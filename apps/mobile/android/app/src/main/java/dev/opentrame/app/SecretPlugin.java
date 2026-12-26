package dev.opentrame.app;

import android.content.Context;
import android.content.SharedPreferences;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.Base64;
import android.util.Log;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.nio.charset.StandardCharsets;
import java.security.KeyStore;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

/**
 * One secret, encrypted with a key that never leaves the phone (Android Keystore).
 * Android may copy the encrypted text to a cloud backup: nobody can read it there, nor on another phone.
 */
@CapacitorPlugin(name = "Secret")
public class SecretPlugin extends Plugin {

    private static final String STORE = "AndroidKeyStore";
    private static final String ALIAS = "opentrame-secret";
    private static final String CIPHER = "AES/GCM/NoPadding";

    private SharedPreferences saved() {
        return getContext().getSharedPreferences("secret", Context.MODE_PRIVATE);
    }

    private SecretKey existing() throws Exception {
        KeyStore store = KeyStore.getInstance(STORE);
        store.load(null);
        return (SecretKey) store.getKey(ALIAS, null);
    }

    private SecretKey create() throws Exception {
        KeyGenerator generator = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, STORE);
        generator.init(
            new KeyGenParameterSpec.Builder(ALIAS, KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                .setKeySize(256)
                .build()
        );
        return generator.generateKey();
    }

    /** Null when there is none, or when it came from another phone and cannot be read. */
    @PluginMethod
    public void get(PluginCall call) {
        String value = null;
        String iv = saved().getString("iv", null);
        String text = saved().getString("text", null);
        if (iv != null && text != null) {
            try {
                Cipher cipher = Cipher.getInstance(CIPHER);
                cipher.init(Cipher.DECRYPT_MODE, existing(), new GCMParameterSpec(128, Base64.decode(iv, Base64.NO_WRAP)));
                value = new String(cipher.doFinal(Base64.decode(text, Base64.NO_WRAP)), StandardCharsets.UTF_8);
            } catch (Exception e) {
                Log.w("Secret", "unreadable: " + e.getClass().getSimpleName());
            }
        }
        call.resolve(new JSObject().put("value", value == null ? JSObject.NULL : value));
    }

    @PluginMethod
    public void set(PluginCall call) {
        String value = call.getString("value");
        if (value == null || value.isEmpty()) {
            call.reject("No value");
            return;
        }
        try {
            SecretKey key = existing();
            Cipher cipher = Cipher.getInstance(CIPHER);
            cipher.init(Cipher.ENCRYPT_MODE, key == null ? create() : key);
            byte[] text = cipher.doFinal(value.getBytes(StandardCharsets.UTF_8));
            boolean done = saved()
                .edit()
                .putString("iv", Base64.encodeToString(cipher.getIV(), Base64.NO_WRAP))
                .putString("text", Base64.encodeToString(text, Base64.NO_WRAP))
                .commit();
            if (done) call.resolve();
            else call.reject("Not saved");
        } catch (Exception e) {
            call.reject("Not saved: " + e.getClass().getSimpleName());
        }
    }

    @PluginMethod
    public void clear(PluginCall call) {
        if (!saved().edit().clear().commit()) {
            call.reject("Not erased");
            return;
        }
        try {
            KeyStore store = KeyStore.getInstance(STORE);
            store.load(null);
            store.deleteEntry(ALIAS);
        } catch (Exception e) {
            /* The text is gone: the key alone opens nothing. */
            Log.w("Secret", "alias kept: " + e.getClass().getSimpleName());
        }
        call.resolve();
    }
}
