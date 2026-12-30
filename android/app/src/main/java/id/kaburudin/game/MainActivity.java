package id.kaburudin.game;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.DisplayCutout;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import android.window.OnBackInvokedDispatcher;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Locale;

/** Menampilkan game (berkas web di dalam aplikasi) sepenuh layar, tanpa internet. */
public class MainActivity extends Activity {
    // Alamat khusus milik Android untuk isi lokal. Asal yang tetap membuat rekor dan koin tersimpan.
    private static final String HOST = "appassets.androidplatform.net";
    private static final String ALAMAT = "https://" + HOST + "/index.html";

    private WebView web;
    private String areaAman = "";
    private int gagal;
    private long gagalAkhir;

    @Override
    protected void onCreate(Bundle simpanan) {
        super.onCreate(simpanan);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(p);
        }
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::kembali);
        }
        pasangWeb();
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void pasangWeb() {
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.merah));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHapticFeedbackEnabled(false);
        web.setOnLongClickListener(v -> true);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        s.setSupportZoom(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.setWebViewClient(new Klien());
        web.setOnApplyWindowInsetsListener((v, in) -> { catatAreaAman(in); return in; });
        setContentView(web);
        layarPenuh();
        web.loadUrl(ALAMAT);
    }

    private class Klien extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            String jalur = u.getPath();
            if (HOST.equals(u.getHost()) && jalur != null) {
                try {
                    return new WebResourceResponse(jenis(jalur), "utf-8", getAssets().open("game" + jalur));
                } catch (IOException e) { /* tidak ada: jawab 404 di bawah */ }
            }
            return new WebResourceResponse("text/plain", "utf-8", 404, "Tidak ada", null,
                    new ByteArrayInputStream(new byte[0]));
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            return !HOST.equals(r.getUrl().getHost());
        }

        @Override
        public void onPageFinished(WebView v, String alamat) { kirimAreaAman(); }

        @Override
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            // Mesin web mati (biasanya kehabisan memori): buka ulang. Kalau berulang, menyerah dengan pesan
            // yang jelas daripada memuat ulang tanpa henti.
            ((ViewGroup) v.getParent()).removeView(v);
            v.destroy();
            long kini = SystemClock.elapsedRealtime();
            gagal = kini - gagalAkhir < 60_000 ? gagal + 1 : 1;
            gagalAkhir = kini;
            if (gagal <= 2) {
                pasangWeb();
            } else {
                Toast.makeText(MainActivity.this, R.string.gagal, Toast.LENGTH_LONG).show();
                finish();
            }
            return true;
        }
    }

    private static String jenis(String j) {
        if (j.endsWith(".html")) return "text/html";
        if (j.endsWith(".js")) return "text/javascript";
        if (j.endsWith(".css")) return "text/css";
        if (j.endsWith(".woff2")) return "font/woff2";
        return "text/plain";
    }

    /** Jarak dari lubang kamera, supaya tombol dan skor tidak tertutup. */
    private void catatAreaAman(WindowInsets in) {
        int a = 0, ka = 0, b = 0, ki = 0;
        if (Build.VERSION.SDK_INT >= 30) {
            Insets i = in.getInsets(WindowInsets.Type.displayCutout());
            a = i.top; ka = i.right; b = i.bottom; ki = i.left;
        } else if (Build.VERSION.SDK_INT >= 28) {
            DisplayCutout c = in.getDisplayCutout();
            if (c != null) {
                a = c.getSafeInsetTop(); ka = c.getSafeInsetRight();
                b = c.getSafeInsetBottom(); ki = c.getSafeInsetLeft();
            }
        }
        float d = getResources().getDisplayMetrics().density;
        areaAman = String.format(Locale.ROOT,
                "(function(s){s.setProperty('--aman-atas','%.1fpx');s.setProperty('--aman-kanan','%.1fpx');"
                        + "s.setProperty('--aman-bawah','%.1fpx');s.setProperty('--aman-kiri','%.1fpx')})"
                        + "(document.documentElement.style)", a / d, ka / d, b / d, ki / d);
        kirimAreaAman();
    }

    private void kirimAreaAman() {
        if (web != null && !areaAman.isEmpty()) web.evaluateJavascript(areaAman, null);
    }

    @SuppressWarnings("deprecation")
    private void layarPenuh() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController k = getWindow().getInsetsController();
            if (k != null) {
                k.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                k.hide(WindowInsets.Type.systemBars());
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    /** Tombol kembali: jeda, tutup lembar, atau keluar kalau sudah di menu utama. */
    private void kembali() {
        web.evaluateJavascript("window.tombolKembali ? tombolKembali() : false",
                hasil -> { if (!"true".equals(hasil)) finish(); });
    }

    /** Hanya dipanggil Android 12 ke bawah. Versi 13 ke atas memakai callback di onCreate. */
    @Override
    @SuppressLint("GestureBackNavigation")
    @SuppressWarnings("deprecation")
    public void onBackPressed() { kembali(); }

    @Override
    public void onWindowFocusChanged(boolean fokus) {
        super.onWindowFocusChanged(fokus);
        if (fokus) layarPenuh();
    }

    @Override
    protected void onPause() { web.onPause(); super.onPause(); }

    @Override
    protected void onResume() { super.onResume(); web.onResume(); }

    @Override
    protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
