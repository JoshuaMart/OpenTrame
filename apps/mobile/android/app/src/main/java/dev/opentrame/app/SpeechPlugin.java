package dev.opentrame.app;

import android.media.AudioAttributes;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import android.util.Log;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * The voices of the phone. The choice of a voice is in voices.ts.
 * Android lists voices that are not installed: `missing` says so, the usual extensions do not.
 */
@CapacitorPlugin(name = "Speech")
public class SpeechPlugin extends Plugin {

    private TextToSpeech tts;
    /** Null until the engine has answered. */
    private Boolean ready;
    private final List<Runnable> waiting = new ArrayList<>();
    private final Map<String, Voice> known = new ConcurrentHashMap<>();
    private final Map<String, PluginCall> speaking = new ConcurrentHashMap<>();

    @Override
    public void load() {
        tts = new TextToSpeech(getContext().getApplicationContext(), (status) -> getBridge().executeOnMainThread(() -> start(status)));
    }

    private void start(int status) {
        ready = status == TextToSpeech.SUCCESS;
        if (ready) {
            tts.setAudioAttributes(
                new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build()
            );
            tts.setOnUtteranceProgressListener(listener);
        }
        for (Runnable task : waiting) task.run();
        waiting.clear();
    }

    private void whenReady(Runnable task) {
        getBridge().executeOnMainThread(() -> {
            if (ready == null) waiting.add(task);
            else task.run();
        });
    }

    /** Voices of a language, such as "en". Empty when the phone has no engine. */
    @PluginMethod
    public void voices(PluginCall call) {
        String lang = call.getString("lang", "");
        whenReady(() -> {
            JSArray list = new JSArray();
            try {
                Set<Voice> all = ready ? tts.getVoices() : null;
                if (all != null) for (Voice voice : all) {
                    if (!voice.getLocale().getLanguage().equals(lang)) continue;
                    known.put(voice.getName(), voice);
                    Set<String> features = voice.getFeatures();
                    list.put(
                        new JSObject()
                            .put("name", voice.getName())
                            .put("lang", voice.getLocale().toLanguageTag())
                            .put("online", voice.isNetworkConnectionRequired())
                            .put("missing", features != null && features.contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED))
                    );
                }
            } catch (RuntimeException e) {
                /* Some engines crash here. No voice, so no button. */
                Log.w("Speech", "voices", e);
            }
            call.resolve(new JSObject().put("voices", list));
        });
    }

    /** Answers at the end of the sentence, or when it is stopped. */
    @PluginMethod
    public void speak(PluginCall call) {
        String text = call.getString("text", "");
        String name = call.getString("voice", "");
        whenReady(() -> {
            Voice voice = known.get(name);
            if (!ready || voice == null || tts.setVoice(voice) != TextToSpeech.SUCCESS) {
                call.reject("No such voice");
                return;
            }
            String id = UUID.randomUUID().toString();
            speaking.put(id, call);
            if (tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, id) != TextToSpeech.SUCCESS) fail(id);
        });
    }

    @PluginMethod
    public void stop(PluginCall call) {
        whenReady(() -> {
            if (ready) tts.stop();
            call.resolve();
        });
    }

    private void end(String id) {
        PluginCall call = speaking.remove(id);
        if (call != null) call.resolve();
    }

    private void fail(String id) {
        PluginCall call = speaking.remove(id);
        if (call != null) call.reject("The voice did not answer");
    }

    private final UtteranceProgressListener listener = new UtteranceProgressListener() {
        @Override
        public void onStart(String id) {}

        @Override
        public void onDone(String id) {
            end(id);
        }

        @Override
        public void onStop(String id, boolean interrupted) {
            end(id);
        }

        @Override
        public void onError(String id) {
            fail(id);
        }

        @Override
        public void onError(String id, int code) {
            fail(id);
        }
    };

    @Override
    protected void handleOnPause() {
        if (Boolean.TRUE.equals(ready)) tts.stop();
    }

    @Override
    protected void handleOnDestroy() {
        tts.shutdown();
    }
}
