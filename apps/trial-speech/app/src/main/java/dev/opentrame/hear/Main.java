package dev.opentrame.hear;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.media.*;
import android.net.ConnectivityManager;
import android.net.Uri;
import android.os.*;
import android.provider.Settings;
import android.speech.*;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import android.util.Log;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.FrameLayout;
import java.io.*;
import java.nio.*;
import java.nio.file.Files;
import java.util.*;
import org.json.*;

/** Does the phone understand the learner, without a network? Only the recognizer that runs on the phone is used, never the online one. */
public class Main extends Activity {
  static final String TAG = "OTHEAR", HOME = "https://localhost/";
  static final int RATE = 16000;
  final Handler main = new Handler(Looper.getMainLooper());
  WebView web; TextToSpeech tts; Boolean ready; boolean asking;
  SpeechRecognizer recognizer; Session session;
  /** Own voice of the last sentence, in memory only. */
  volatile short[] take; AudioTrack player;
  final List<Runnable> waiting = new ArrayList<>();
  final Map<String, Runnable> files = new HashMap<>();

  @Override public void onCreate(Bundle b) {
    super.onCreate(b);
    FrameLayout page = new FrameLayout(this); page.setBackgroundColor(Color.rgb(32, 36, 68));
    page.setOnApplyWindowInsetsListener((v, i) -> { android.graphics.Insets x = i.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout()); v.setPadding(x.left, x.top, x.right, x.bottom); return i; });
    web = new WebView(this); web.setBackgroundColor(Color.TRANSPARENT); page.addView(web); setContentView(page);
    getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    WebSettings s = web.getSettings(); s.setJavaScriptEnabled(true); s.setAllowFileAccess(false); s.setAllowContentAccess(false);
    s.setTextZoom(Math.round(getResources().getConfiguration().fontScale * 100));
    web.addJavascriptInterface(new Bridge(), "Native");
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        String path = r.getUrl().getPath(), name = path == null || path.equals("/") ? "index.html" : path.substring(1);
        if (r.getUrl().toString().startsWith(HOME)) try {
          return new WebResourceResponse(name.endsWith(".js") ? "text/javascript" : "text/html", "utf-8", getAssets().open(name));
        } catch (IOException e) { /* below */ }
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not found", new HashMap<>(), new ByteArrayInputStream(new byte[0]));
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
    });
    web.setWebChromeClient(new WebChromeClient() { @Override public boolean onConsoleMessage(ConsoleMessage m) { Log.i(TAG, m.message()); return true; } });
    tts = new TextToSpeech(getApplicationContext(), status -> main.post(() -> {
      ready = status == TextToSpeech.SUCCESS && choose();
      if (ready) tts.setOnUtteranceProgressListener(voice);
      for (Runnable r : waiting) r.run();
      waiting.clear();
    }));
    setVolumeControlStream(AudioManager.STREAM_MUSIC);
    web.loadUrl(HOME);
  }

  void send(String type, Object... pairs) {
    JSONObject o = new JSONObject();
    try { for (int i = 0; i < pairs.length; i += 2) o.put((String) pairs[i], JSONObject.wrap(pairs[i + 1])); } catch (JSONException e) { Log.w(TAG, type, e); }
    main.post(() -> { if (web != null) web.evaluateJavascript("window.heard && heard(" + JSONObject.quote(type) + "," + o + ")", null); });
  }
  boolean allowed() { return checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED; }
  @Override public void onRequestPermissionsResult(int code, String[] names, int[] results) {
    asking = false; send("permit", "ok", allowed());
  }

  /* ---- Recognition ---- */

  boolean available() { return SpeechRecognizer.isOnDeviceRecognitionAvailable(this); }
  SpeechRecognizer recognizer() {
    if (recognizer == null) recognizer = SpeechRecognizer.createOnDeviceSpeechRecognizer(this);
    return recognizer;
  }
  void drop() { if (recognizer != null) { recognizer.destroy(); recognizer = null; } }
  Intent intent(String lang) {
    return new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
      .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
      .putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang).putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, true)
      .putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, getPackageName())
      .putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5).putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
      .putExtra(RecognizerIntent.EXTRA_REQUEST_WORD_CONFIDENCE, true);
  }

  /** One sentence. Its answers stop counting once it is over: a late one must not land on the next sentence. */
  class Session implements RecognitionListener {
    final String id; final long start = SystemClock.elapsedRealtime(); long ended; volatile boolean over; double level = -99;
    ParcelFileDescriptor read; volatile boolean recording; boolean known; List<String> partial = List.of(); final List<List<String>> parts = new ArrayList<>(); final Runnable late = () -> fail(-1);
    Session(String id) { this.id = id; }
    long ms() { return SystemClock.elapsedRealtime() - start; }
    void limit(long ms) { main.removeCallbacks(late); main.postDelayed(late, ms); }

    void begin(String lang, boolean copy, short[] sound) {
      try {
        Intent i = intent(lang);
        if (copy || sound != null) {
          ParcelFileDescriptor[] pipe = ParcelFileDescriptor.createPipe(); read = pipe[0];
          i.putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE, read).putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_CHANNEL_COUNT, 1)
            .putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_ENCODING, AudioFormat.ENCODING_PCM_16BIT).putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_SAMPLING_RATE, RATE);
          recording = true;
          new Thread(() -> feed(pipe[1], sound)).start();
        }
        recognizer().setRecognitionListener(this); recognizer().startListening(i); limit(6000);
      } catch (IOException | RuntimeException e) { Log.w(TAG, "start", e); fail(-2); }
    }
    /** The microphone, or a sound that already exists and arrives at the same pace, sent to the recognizer until the sentence is over. */
    void feed(ParcelFileDescriptor write, short[] sound) {
      AudioRecord mic = null; ShortBuffer kept = ShortBuffer.allocate(RATE * 16); String why = "bouton";
      try (OutputStream out = new ParcelFileDescriptor.AutoCloseOutputStream(write)) {
        if (sound == null) {
          mic = new AudioRecord(MediaRecorder.AudioSource.VOICE_RECOGNITION, RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT, RATE);
          mic.startRecording();
        }
        short[] part = new short[RATE / 20]; Ending ending = new Ending();
        for (int k = 0; recording && kept.remaining() >= part.length; k++) {
          if (sound == null) { int n = mic.read(part, 0, part.length); if (n < part.length) { Log.w(TAG, "microphone read " + n); break; } }
          else { for (int i = 0; i < part.length; i++) part[i] = k * part.length + i < sound.length ? sound[k * part.length + i] : (short) (Math.random() * 80 - 40); SystemClock.sleep(50); }
          /* The finger that touched the button is still heard. */
          if (k < 6) { out.write(new byte[part.length * 2]); continue; }
          if (k == 6) main.post(() -> onReadyForSpeech(null));
          kept.put(part); out.write(bytes(part, part.length));
          double level = rms(part, part.length); main.post(() -> onRmsChanged((float) ((20 * Math.log10(Math.max(1, level)) - 36) / 3)));
          String end = ending.push(level); if (end != null) { why = end; recording = false; }
        }
        recording = false; if (mic != null) mic.stop();
        main.post(this::finished);
        for (int i = 0; i < 20 && !over; i++) { out.write(new byte[RATE / 10]); SystemClock.sleep(50); }
      } catch (IOException | RuntimeException e) { Log.i(TAG, "sound no longer read: " + e.getMessage()); }
      finally {
        if (mic != null) mic.release();
        short[] all = Arrays.copyOf(kept.array(), kept.position()); int peak = 0; for (short x : all) peak = Math.max(peak, Math.abs(x));
        send("sound", "id", id, "length", all.length * 1000 / RATE, "level", Math.round(rms(all, all.length)), "peak", peak, "why", why);
        if (sound == null) main.post(() -> { if (session == this && all.length > 0) take = all; });
      }
    }
    void finished() { if (over) return; ended = ms(); limit(10000); send("end", "id", id, "ms", ended); }
    void close() {
      over = true; recording = false; main.removeCallbacks(late);
      if (read != null) try { read.close(); } catch (IOException e) { /* already closed */ }
    }
    void fail(int code) {
      if (over) return;
      close(); if (code < 0) drop();
      send("error", "id", id, "code", code, "ms", ms());
    }
    @Override public void onReadyForSpeech(Bundle b) { if (over || known) return; known = true; limit(20000); send("ready", "id", id, "ms", ms()); }
    @Override public void onBeginningOfSpeech() { next(); if (!over) send("begin", "id", id, "ms", ms()); }
    @Override public void onRmsChanged(float db) { if (!over && Math.abs(db - level) > 1) { level = db; send("level", "id", id, "db", (double) db); } }
    /* With our own sound, this is only the end of a part: a pause, or a noise. */
    @Override public void onEndOfSpeech() { if (read == null) finished(); }
    /** The recognizer cuts a sentence at each pause: the parts are put back together, with their other proposals. */
    void next() { if (!blank(partial)) { parts.add(partial); partial = List.of(); } }
    List<String> whole() {
      next(); List<String> all = List.of("");
      for (List<String> p : parts) { List<String> more = new ArrayList<>(); for (String a : all) for (String b : p) if (more.size() < 8) more.add((a + " " + b.strip()).strip()); all = more; }
      return all;
    }
    @Override public void onError(int code) {
      /* « Nothing recognized » after a sentence that did arrive: keep the sentence. */
      if (!over && code >= 6 && code <= 7 && !blank(whole())) onResults(new Bundle()); else fail(code);
    }
    @Override public void onResults(Bundle b) {
      if (over) return;
      close();
      List<String> texts = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
      /* With a sound of ours, the last answer is empty: the sentence came just before. */
      boolean early = blank(texts); if (early) texts = whole();
      float[] scores = b.getFloatArray(SpeechRecognizer.CONFIDENCE_SCORES);
      JSONArray sure = new JSONArray(), words = new JSONArray();
      if (scores != null) for (float f : scores) sure.put(Math.round(f * 100) / 100.0 + "");
      if (Build.VERSION.SDK_INT >= 34) { List<RecognitionPart> p = b.getParcelableArrayList(SpeechRecognizer.RECOGNITION_PARTS, RecognitionPart.class); if (p != null) for (RecognitionPart x : p) words.put(x.getRawText() + ":" + x.getConfidenceLevel()); }
      send("results", "id", id, "texts", new JSONArray(texts.stream().map(String::strip).toList()), "scores", sure, "parts", words, "early", early, "ms", ms(), "wait", ended == 0 ? -1 : ms() - ended);
    }
    @Override public void onBufferReceived(byte[] b) {}
    @Override public void onPartialResults(Bundle b) {
      List<String> t = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
      if (!over && !blank(t)) partial = t;
    }
    boolean blank(List<String> t) { return t == null || t.isEmpty() || t.get(0).isBlank(); }
    @Override public void onEvent(int type, Bundle b) {}
  }
  static double rms(short[] s, int n) { double sum = 0; for (int i = 0; i < n; i++) sum += s[i] * (double) s[i]; return Math.sqrt(sum / Math.max(1, n)); }
  static byte[] bytes(short[] s, int n) { ByteBuffer b = ByteBuffer.allocate(n * 2).order(ByteOrder.LITTLE_ENDIAN); b.asShortBuffer().put(s, 0, n); return b.array(); }
  /** Not « cancel »: inside Bridge, that name is the page's own method, which only posts. It once cancelled the sentence that was starting. */
  void abandon() { if (session != null && !session.over) { session.close(); if (recognizer != null) recognizer.cancel(); } }
  void quiet() { if (player != null) { player.release(); player = null; } if (Boolean.TRUE.equals(ready)) tts.stop(); }

  /** A WAV file of the phone's voice, brought to the rate of the recognizer. */
  static short[] sound(File f) throws IOException {
    ByteBuffer b = ByteBuffer.wrap(Files.readAllBytes(f.toPath())).order(ByteOrder.LITTLE_ENDIAN);
    int at = 12, rate = 0, channels = 1, bits = 16;
    while (at + 8 <= b.limit()) {
      int name = b.getInt(at), size = b.getInt(at + 4), from = at + 8;
      if (name == 0x20746d66) { channels = b.getShort(from + 2); rate = b.getInt(from + 4); bits = b.getShort(from + 14); }
      if (name == 0x61746164) {
        if (rate == 0 || bits != 16) break;
        int frames = Math.min(size < 0 ? Integer.MAX_VALUE : size, b.limit() - from) / 2 / channels; short[] out = new short[(int) ((long) frames * RATE / rate)];
        double step = (double) rate / RATE;
        for (int i = 0; i < out.length; i++) { /* The mean of what one new sample covers. */
          int x = (int) (i * step), y = Math.min(frames, Math.max(x + 1, (int) Math.ceil((i + 1) * step))); long sum = 0;
          for (int k = x; k < y; k++) sum += b.getShort(from + k * 2 * channels);
          out[i] = (short) (sum / (y - x));
        }
        return out;
      }
      if (size < 0) break;
      at = from + size + (size & 1);
    }
    throw new IOException("not a 16-bit WAV file");
  }

  /** What a learner does: the finger on the button, a noise, a moment to read, then the sentence. */
  static short[] staged(short[] voice) {
    short[] all = new short[RATE * 3 / 2 + voice.length];
    for (int i = 0; i < all.length; i++) { boolean noise = i < RATE / 10 || (i > RATE * 6 / 10 && i < RATE * 7 / 10); all[i] = (short) ((Math.random() * 2 - 1) * (noise ? 2500 : 40)); }
    System.arraycopy(voice, 0, all, RATE * 3 / 2, voice.length); return all;
  }

  /* ---- The phone's voice: the order of voices.ts in OpenTrame ---- */

  boolean choose() {
    Voice best = null; int score = 99;
    try {
      for (Voice v : tts.getVoices()) {
        if (!v.getLocale().getLanguage().equals("en") || v.isNetworkConnectionRequired()) continue;
        if (v.getFeatures() != null && v.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) continue;
        String c = v.getLocale().getCountry(); int n = c.equals("GB") ? 0 : c.equals("US") ? 2 : 4;
        if (n < score || (n == score && v.getName().compareTo(best.getName()) < 0)) { best = v; score = n; }
      }
    } catch (RuntimeException e) { Log.w(TAG, "voices", e); }
    Log.i(TAG, "voice " + (best == null ? "none" : best.getName()));
    return best != null && tts.setVoice(best) == TextToSpeech.SUCCESS;
  }
  void spoken(String id, boolean ok) {
    main.post(() -> { Runnable file = files.remove(id); if (file == null) send("said", "id", id, "ok", ok); else if (ok) file.run(); else { File f = new File(getCacheDir(), "voice.wav"); f.delete(); if (session != null && session.id.equals(id)) session.fail(-3); } });
  }
  final UtteranceProgressListener voice = new UtteranceProgressListener() {
    @Override public void onStart(String id) {}
    @Override public void onDone(String id) { spoken(id, true); }
    @Override public void onStop(String id, boolean cut) { spoken(id, false); }
    @Override public void onError(String id) { spoken(id, false); }
    @Override public void onError(String id, int code) { spoken(id, false); }
  };
  void withVoice(Runnable r) { if (ready == null) waiting.add(r); else r.run(); }

  class Bridge {
    @JavascriptInterface public String state() throws JSONException {
      ConnectivityManager net = getSystemService(ConnectivityManager.class);
      return new JSONObject().put("available", available()).put("allowed", allowed()).put("network", net.getActiveNetwork() != null)
        .put("plane", Settings.Global.getInt(getContentResolver(), Settings.Global.AIRPLANE_MODE_ON, 0) == 1).put("android", Build.VERSION.SDK_INT).put("phone", Build.MODEL).put("self", getIntent().getBooleanExtra("self", false)).toString();
    }
    @JavascriptInterface public void permit() { main.post(() -> { if (allowed()) send("permit", "ok", true); else { asking = true; requestPermissions(new String[] { Manifest.permission.RECORD_AUDIO }, 1); } }); }
    @JavascriptInterface public void support() {
      main.post(() -> {
        if (!available()) { send("support", "error", -4); return; }
        recognizer().checkRecognitionSupport(intent("en-GB"), getMainExecutor(), new RecognitionSupportCallback() {
          @Override public void onSupportResult(RecognitionSupport s) { send("support", "installed", new JSONArray(s.getInstalledOnDeviceLanguages()), "supported", new JSONArray(s.getSupportedOnDeviceLanguages()), "pending", new JSONArray(s.getPendingOnDeviceLanguages()), "online", new JSONArray(s.getOnlineLanguages())); }
          @Override public void onError(int code) { send("support", "error", code); }
        });
      });
    }
    @JavascriptInterface public void download(String lang) {
      main.post(() -> {
        if (Build.VERSION.SDK_INT < 34) { recognizer().triggerModelDownload(intent(lang)); send("download", "state", "scheduled"); return; }
        recognizer().triggerModelDownload(intent(lang), getMainExecutor(), new ModelDownloadListener() {
          @Override public void onProgress(int percent) { send("download", "state", "progress", "percent", percent); }
          @Override public void onSuccess() { send("download", "state", "done"); }
          @Override public void onScheduled() { send("download", "state", "scheduled"); }
          @Override public void onError(int code) { send("download", "state", "error", "code", code); }
        });
      });
    }
    /** `copy`: we record, and give the sound to the recognizer. Otherwise it opens the microphone itself. */
    @JavascriptInterface public void listen(String id, String lang, boolean copy) {
      main.post(() -> { abandon(); quiet(); take = null; session = new Session(id); if (allowed()) session.begin(lang, copy, null); else session.fail(9); });
    }
    /** The phone's voice says the sentence into a file, without a sound, and the recognizer listens to that file. */
    @JavascriptInterface public void listenToVoice(String id, String lang, String text) {
      main.post(() -> {
        abandon(); quiet(); take = null; Session s = session = new Session(id); s.limit(15000);
        withVoice(() -> {
          File f = new File(getCacheDir(), "voice.wav");
          files.put(id, () -> { try { if (!s.over) s.begin(lang, false, staged(sound(f))); } catch (IOException | RuntimeException e) { Log.w(TAG, "wav", e); s.fail(-3); } finally { f.delete(); } });
          if (!ready || tts.synthesizeToFile(text, new Bundle(), f, id) != TextToSpeech.SUCCESS) { files.remove(id); s.fail(-3); }
        });
      });
    }
    @JavascriptInterface public void finish() { main.post(() -> { if (session == null || session.over) return; session.recording = false; session.limit(10000); if (session.read == null && recognizer != null) recognizer.stopListening(); }); }
    @JavascriptInterface public void cancel() { main.post(Main.this::abandon); }
    @JavascriptInterface public void forget() { main.post(() -> { abandon(); quiet(); take = null; }); }
    @JavascriptInterface public boolean hasTake() { return take != null; }
    @JavascriptInterface public void mine() {
      main.post(() -> {
        quiet(); if (take == null) return;
        player = new AudioTrack.Builder().setTransferMode(AudioTrack.MODE_STATIC).setBufferSizeInBytes(take.length * 2)
          .setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build())
          .setAudioFormat(new AudioFormat.Builder().setSampleRate(RATE).setEncoding(AudioFormat.ENCODING_PCM_16BIT).setChannelMask(AudioFormat.CHANNEL_OUT_MONO).build()).build();
        player.write(take, 0, take.length); player.play();
      });
    }
    @JavascriptInterface public void say(String text, String id) { main.post(() -> { quiet(); withVoice(() -> { if (!ready || tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, id) != TextToSpeech.SUCCESS) send("said", "id", id, "ok", false); }); }); }
    @JavascriptInterface public void settings() { main.post(() -> startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", getPackageName(), null)))); }
  }

  /* The permission window pauses the app too: the page is waiting for its answer. */
  @Override protected void onPause() { super.onPause(); if (asking) return; abandon(); quiet(); web.evaluateJavascript("window.leave && leave()", null); }
  @Override protected void onDestroy() { abandon(); quiet(); drop(); if (tts != null) tts.shutdown(); web.destroy(); web = null; super.onDestroy(); }
}
