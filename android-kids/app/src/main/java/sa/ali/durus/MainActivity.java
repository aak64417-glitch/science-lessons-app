package sa.ali.durus;

import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import android.webkit.JavascriptInterface;
import android.content.Intent;
import android.net.Uri;
import android.webkit.ValueCallback;
import android.webkit.PermissionRequest;
import java.util.Locale;
import java.util.ArrayList;
import android.speech.SpeechRecognizer;
import android.speech.RecognizerIntent;
import android.speech.RecognitionListener;
import android.Manifest;
import android.content.pm.PackageManager;
import android.os.Build;
import org.json.JSONObject;
import java.util.concurrent.ConcurrentHashMap;

/* تطبيق «دروس العلوم»: يعرض المنصة بملء الشاشة، ويحفظ الدروس ليعمل دون إنترنت بعد أول فتح */
public class MainActivity extends Activity {
    private static final String HOME = "https://aak64417-glitch.github.io/science-lessons-app/kids/";
    private WebView web;
    private View custom;
    private FrameLayout root;
    /* القراءة الصوتية: محرّك النطق في أندرويد (WebView لا يدعم النطق من المتصفح) */
    private TextToSpeech tts;
    private volatile int ttsState = 0; /* 0 جارٍ التهيئة، 1 جاهز بالعربية، -1 لا يوجد صوت عربي، -2 لا يوجد محرّك نطق */
    private final ConcurrentHashMap<String, String> ttsSt = new ConcurrentHashMap<>();
    /* اختيار الملفات من الجهاز (استيراد الأصوات وغيرها) */
    private ValueCallback<Uri[]> fileCb;
    private static final int FILE_REQ = 7;

    public class TtsBridge {
        @JavascriptInterface public int state() { return ttsState; }
        @JavascriptInterface public boolean ready() { return ttsState == 1; }
        @JavascriptInterface public void speak(String text, String id, float rate, float pitch) {
            if (tts == null || ttsState != 1) { ttsSt.put(id, "error"); return; }
            ttsSt.put(id, "queued");
            tts.setSpeechRate(rate <= 0 ? 1f : rate);
            tts.setPitch(pitch <= 0 ? 1f : pitch);
            Bundle b = new Bundle();
            b.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, 1f);
            if (tts.speak(text, TextToSpeech.QUEUE_FLUSH, b, id) != TextToSpeech.SUCCESS) ttsSt.put(id, "error");
        }
        /* قائمة الأصوات العربية المثبّتة (الاسم، هل هو محلي، الخصائص) لاختيار صوت رجالي */
        @JavascriptInterface public String voices() {
            StringBuilder sb = new StringBuilder("[");
            try { if (tts != null && tts.getVoices() != null) for (Voice v : tts.getVoices()) {
                if (v.getLocale() == null || !"ar".equals(v.getLocale().getLanguage())) continue;
                if (v.getFeatures() != null && v.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) continue;
                if (sb.length() > 1) sb.append(',');
                String f = v.getFeatures() == null ? "" : v.getFeatures().toString();
                sb.append("{\"name\":\"").append(v.getName().replace("\"", "")).append("\",\"lang\":\"").append(v.getLocale().toLanguageTag())
                  .append("\",\"local\":").append(!v.isNetworkConnectionRequired()).append(",\"q\":").append(v.getQuality())
                  .append(",\"f\":\"").append(f.replace("\"", "")).append("\"}");
            } } catch (Exception e) { }
            return sb.append("]").toString();
        }
        @JavascriptInterface public boolean setVoice(String name) {
            try { if (tts != null && tts.getVoices() != null) for (Voice v : tts.getVoices()) if (v.getName().equals(name)) { tts.setVoice(v); return true; } } catch (Exception e) { }
            return false;
        }
        @JavascriptInterface public String status(String id) { String v = ttsSt.get(id); return v == null ? "none" : v; }
        @JavascriptInterface public void stop() { if (tts != null) tts.stop(); }
        @JavascriptInterface public void openSettings() {
            try { Intent i = new Intent("com.android.settings.TTS_SETTINGS"); i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); startActivity(i); } catch (Exception e) { }
        }
    }


    /* السؤال بالصوت: WebView لا يدعم التعرّف على الكلام من المتصفح، فنستخدم خدمة التعرّف في الجهاز */
    private SpeechRecognizer stt;
    private String sttPending = null;
    private static final int MIC_REQ = 9;
    private static final int MIC_REQ2 = 10;
    private PermissionRequest pendingWebPerm = null;
    public class SttBridge {
        @JavascriptInterface public void start(String lang) { runOnUiThread(() -> startStt(lang == null || lang.isEmpty() ? "ar-SA" : lang)); }
        @JavascriptInterface public void stop() { runOnUiThread(() -> { if (stt != null) stt.stopListening(); }); }
        @JavascriptInterface public boolean available() { return SpeechRecognizer.isRecognitionAvailable(MainActivity.this); }
    }
    private void sttJs(String fn, String arg) {
        final String q = JSONObject.quote(arg == null ? "" : arg);
        final String code = "(function(t){function f(w){try{if(w." + fn + "){w." + fn + "(t);return true}}catch(e){}try{for(var i=0;i<w.frames.length;i++)if(f(w.frames[i]))return true}catch(e){}return false}f(window)})(" + q + ")";
        web.post(() -> web.evaluateJavascript(code, null));
    }
    private void startStt(String lang) {
        if (Build.VERSION.SDK_INT >= 23 && checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            sttPending = lang; requestPermissions(new String[]{ Manifest.permission.RECORD_AUDIO }, MIC_REQ); return;
        }
        if (!SpeechRecognizer.isRecognitionAvailable(this)) { sttJs("__sttErr", "لا تتوفر خدمة التعرّف على الكلام في هذا الجهاز؛ اكتب السؤال بدلًا من ذلك."); return; }
        try {
            if (stt == null) {
                stt = SpeechRecognizer.createSpeechRecognizer(this);
                stt.setRecognitionListener(new RecognitionListener() {
                    @Override public void onReadyForSpeech(Bundle b) { }
                    @Override public void onBeginningOfSpeech() { }
                    @Override public void onRmsChanged(float v) { }
                    @Override public void onBufferReceived(byte[] b) { }
                    @Override public void onEndOfSpeech() { }
                    @Override public void onPartialResults(Bundle b) { }
                    @Override public void onEvent(int t, Bundle b) { }
                    @Override public void onResults(Bundle b) {
                        ArrayList<String> r = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                        if (r != null && !r.isEmpty()) sttJs("__stt", r.get(0)); else sttJs("__sttErr", "لم أسمع سؤالًا واضحًا؛ حاول مرة أخرى.");
                    }
                    @Override public void onError(int e) {
                        String m = (e == SpeechRecognizer.ERROR_NO_MATCH || e == SpeechRecognizer.ERROR_SPEECH_TIMEOUT) ? "لم أسمع سؤالًا واضحًا؛ حاول مرة أخرى."
                                 : (e == SpeechRecognizer.ERROR_NETWORK || e == SpeechRecognizer.ERROR_NETWORK_TIMEOUT) ? "التعرّف على الكلام يحتاج اتصالًا بالإنترنت."
                                 : (e == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS) ? "اسمح للتطبيق باستخدام الميكروفون من إعدادات الجهاز."
                                 : "تعذّر سماع السؤال؛ اكتبه بدلًا من ذلك.";
                        sttJs("__sttErr", m);
                    }
                });
            }
            Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang);
            i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, lang);
            i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
            i.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, false);
            stt.startListening(i);
        } catch (Exception ex) { sttJs("__sttErr", "تعذّر تشغيل الميكروفون؛ اكتب السؤال بدلًا من ذلك."); }
    }
    @Override
    public void onRequestPermissionsResult(int req, String[] perms, int[] res) {
        if (req == MIC_REQ2) {
            PermissionRequest pr = pendingWebPerm; pendingWebPerm = null;
            if (pr != null) { if (res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED) pr.grant(new String[]{ PermissionRequest.RESOURCE_AUDIO_CAPTURE }); else pr.deny(); }
            return;
        }
        if (req == MIC_REQ) {
            String l = sttPending; sttPending = null;
            if (res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED && l != null) startStt(l);
            else sttJs("__sttErr", "لم يُسمح باستخدام الميكروفون؛ يمكنك كتابة السؤال.");
            return;
        }
        super.onRequestPermissionsResult(req, perms, res);
    }

    private void initTts() {
        try {
            tts = new TextToSpeech(this, st -> {
                if (st != TextToSpeech.SUCCESS) { ttsState = -2; return; }
                int r = tts.setLanguage(new Locale("ar", "SA"));
                if (r < 0) r = tts.setLanguage(new Locale("ar"));
                ttsState = r >= 0 ? 1 : -1;
                tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                    @Override public void onStart(String id) { ttsSt.put(id, "start"); }
                    @Override public void onDone(String id) { ttsSt.put(id, "done"); }
                    @Override public void onError(String id) { ttsSt.put(id, "error"); }
                    @Override public void onStop(String id, boolean interrupted) { ttsSt.put(id, "stop"); }
                });
            });
        } catch (Exception e) { ttsState = -2; }
    }

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        root = new FrameLayout(this);
        web = new WebView(this);
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        initTts();
        web.addJavascriptInterface(new TtsBridge(), "AndroidTTS");
        web.addJavascriptInterface(new SttBridge(), "AndroidSTT");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView v, String url) {
                /* بعد نجاح التحميل نعود لجلب أحدث نسخة من الإنترنت (لا نبقى على النسخة المحفوظة) */
                if (v.getSettings().getCacheMode() != WebSettings.LOAD_DEFAULT) v.getSettings().setCacheMode(WebSettings.LOAD_DEFAULT);
            }
            @Override
            public void onReceivedError(WebView v, WebResourceRequest req, WebResourceError err) {
                if (req.isForMainFrame() && v.getSettings().getCacheMode() == WebSettings.LOAD_DEFAULT) {
                    v.getSettings().setCacheMode(WebSettings.LOAD_CACHE_ELSE_NETWORK);
                    v.loadUrl(HOME);
                }
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onShowCustomView(View view, CustomViewCallback cb) {
                custom = view;
                root.addView(view, new FrameLayout.LayoutParams(-1, -1));
                web.setVisibility(View.GONE);
            }
            @Override
            public void onHideCustomView() {
                if (custom != null) { root.removeView(custom); custom = null; }
                web.setVisibility(View.VISIBLE);
            }
            /* تسجيل المعلّم شرحه بصوته داخل الدرس (الميكروفون عبر المتصفح) */
            @Override
            public void onPermissionRequest(final PermissionRequest r) {
                runOnUiThread(() -> {
                    boolean audio = false;
                    for (String x : r.getResources()) if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(x)) audio = true;
                    if (!audio) { r.deny(); return; }
                    if (Build.VERSION.SDK_INT >= 23 && checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                        pendingWebPerm = r; requestPermissions(new String[]{ Manifest.permission.RECORD_AUDIO }, MIC_REQ2);
                    } else r.grant(new String[]{ PermissionRequest.RESOURCE_AUDIO_CAPTURE });
                });
            }
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (fileCb != null) fileCb.onReceiveValue(null);
                fileCb = cb;
                try {
                    Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    i.setType("*/*");
                    if (p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE) i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                    startActivityForResult(Intent.createChooser(i, "اختر ملفًا"), FILE_REQ);
                } catch (Exception e) { fileCb = null; return false; }
                return true;
            }
        });
        if (state != null) web.restoreState(state); else web.loadUrl(HOME);
        immersive();
    }

    private void immersive() {
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN |
            View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE |
            View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
    }

    @Override
    public void onWindowFocusChanged(boolean focus) { super.onWindowFocusChanged(focus); if (focus) immersive(); }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        if (req == FILE_REQ) {
            if (fileCb != null) {
                Uri[] r = null;
                if (res == RESULT_OK && data != null) {
                    if (data.getClipData() != null) { int n = data.getClipData().getItemCount(); r = new Uri[n]; for (int k = 0; k < n; k++) r[k] = data.getClipData().getItemAt(k).getUri(); }
                    else if (data.getData() != null) r = new Uri[]{ data.getData() };
                }
                fileCb.onReceiveValue(r); fileCb = null;
            }
            return;
        }
        super.onActivityResult(req, res, data);
    }

    @Override
    protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }

    @Override
    protected void onDestroy() { if (stt != null) { try { stt.destroy(); } catch (Exception e) { } } if (tts != null) { tts.stop(); tts.shutdown(); } super.onDestroy(); }

    @Override
    public void onBackPressed() {
        if (custom != null) { web.getWebChromeClient().onHideCustomView(); return; }
        web.evaluateJavascript("(function(){var p=document.getElementById('player');if(p&&!p.hidden){document.getElementById('pClose').click();return 1}return 0})()", r -> {
            if ("1".equals(r)) return;
            if (web.canGoBack()) web.goBack(); else finish();
        });
    }
}
