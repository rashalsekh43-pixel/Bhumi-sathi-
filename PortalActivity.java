package in.bhumisathi.app;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.webkit.CookieManager;
import android.webkit.SslErrorHandler;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.net.http.SslError;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

public class PortalActivity extends Activity {
    private static final String HOME = "https://banglarbhumi.gov.in/";
    private WebView web;
    private ProgressBar progress;
    private ValueCallback<Uri[]> uploadCallback;
    private static final int FILE_REQUEST = 701;
    private int dp(float v) { return (int)(v * getResources().getDisplayMetrics().density + .5f); }

    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().setStatusBarColor(Color.rgb(247,247,241));
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
        LinearLayout root = new LinearLayout(this); root.setOrientation(LinearLayout.VERTICAL); root.setBackgroundColor(Color.WHITE);
        LinearLayout bar = new LinearLayout(this); bar.setGravity(Gravity.CENTER_VERTICAL); bar.setPadding(dp(12), 0, dp(12), 0); bar.setBackgroundColor(Color.rgb(247,247,241));
        TextView back = new TextView(this); back.setText("‹"); back.setTextSize(30); back.setTextColor(Color.rgb(21,59,53)); back.setGravity(Gravity.CENTER); bar.addView(back, new LinearLayout.LayoutParams(dp(42), dp(52))); back.setOnClickListener(v -> onBackPressed());
        LinearLayout labels = new LinearLayout(this); labels.setOrientation(LinearLayout.VERTICAL); TextView title = new TextView(this); title.setText("Official BanglarBhumi"); title.setTextColor(Color.rgb(31,43,39)); title.setTextSize(15); title.setTypeface(null, 1); labels.addView(title);
        TextView sub = new TextView(this); sub.setText("banglarbhumi.gov.in"); sub.setTextColor(Color.rgb(111,124,117)); sub.setTextSize(11); labels.addView(sub); bar.addView(labels, new LinearLayout.LayoutParams(0, -2, 1));
        TextView browser = new TextView(this); browser.setText("↗"); browser.setTextSize(22); browser.setTextColor(Color.rgb(21,59,53)); browser.setGravity(Gravity.CENTER); bar.addView(browser, new LinearLayout.LayoutParams(dp(42), dp(52))); browser.setOnClickListener(v -> openExternal(HOME));
        root.addView(bar, new LinearLayout.LayoutParams(-1, dp(56)));
        progress = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal); progress.setMax(100); progress.setProgressTintList(android.content.res.ColorStateList.valueOf(Color.rgb(35,107,85))); progress.setBackgroundColor(Color.rgb(235,238,232)); root.addView(progress, new LinearLayout.LayoutParams(-1, dp(3)));
        FrameLayout frame = new FrameLayout(this); root.addView(frame, new LinearLayout.LayoutParams(-1, 0, 1));
        web = new WebView(this); frame.addView(web, new FrameLayout.LayoutParams(-1, -1));
        web.setBackgroundColor(Color.WHITE);
        WebSettings settings = web.getSettings(); settings.setJavaScriptEnabled(true); settings.setDomStorageEnabled(true); settings.setLoadsImagesAutomatically(true); settings.setSupportZoom(true); settings.setBuiltInZoomControls(true); settings.setDisplayZoomControls(false); settings.setAllowFileAccess(false); settings.setAllowContentAccess(true); settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        CookieManager.getInstance().setAcceptCookie(true); CookieManager.getInstance().setAcceptThirdPartyCookies(web, false);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl(); String host = uri.getHost();
                if (host != null && (host.equals("banglarbhumi.gov.in") || host.endsWith(".banglarbhumi.gov.in"))) return false;
                openExternal(uri.toString()); return true;
            }
            @Override public void onReceivedSslError(WebView view, SslErrorHandler handler, SslError error) { handler.cancel(); Toast.makeText(PortalActivity.this, "Secure connection could not be verified.", Toast.LENGTH_LONG).show(); }
            @Override public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) showError(frame);
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onProgressChanged(WebView view, int value) { progress.setProgress(value); progress.setVisibility(value >= 100 ? View.GONE : View.VISIBLE); }
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (uploadCallback != null) uploadCallback.onReceiveValue(null); uploadCallback = callback;
                Intent intent = new Intent(Intent.ACTION_GET_CONTENT); intent.addCategory(Intent.CATEGORY_OPENABLE); intent.setType("*/*");
                try { startActivityForResult(Intent.createChooser(intent, "Select document"), FILE_REQUEST); return true; }
                catch (ActivityNotFoundException e) { uploadCallback = null; return false; }
            }
        });
        setContentView(root);
        web.loadUrl(HOME);
    }
    private void showError(FrameLayout frame) {
        if (frame.findViewWithTag("offline") != null) return;
        LinearLayout panel = new LinearLayout(this); panel.setTag("offline"); panel.setOrientation(LinearLayout.VERTICAL); panel.setGravity(Gravity.CENTER); panel.setPadding(dp(28), dp(24), dp(28), dp(24)); panel.setBackgroundColor(Color.WHITE);
        TextView h = new TextView(this); h.setText("The official portal could not be reached"); h.setTextSize(18); h.setTextColor(Color.rgb(31,43,39)); h.setTypeface(null, 1); h.setGravity(Gravity.CENTER); panel.addView(h);
        TextView p = new TextView(this); p.setText("Check your internet connection or try again later. The government website may also be temporarily unavailable."); p.setTextSize(13); p.setTextColor(Color.rgb(111,124,117)); p.setGravity(Gravity.CENTER); p.setPadding(0, dp(10), 0, dp(18)); panel.addView(p);
        Button retry = new Button(this); retry.setText("Try again"); retry.setAllCaps(false); retry.setOnClickListener(v -> { frame.removeView(panel); web.loadUrl(HOME); }); panel.addView(retry);
        frame.addView(panel, new FrameLayout.LayoutParams(-1, -1));
    }
    private void openExternal(String url) { try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception e) { Toast.makeText(this, "No browser available.", Toast.LENGTH_SHORT).show(); } }
    @Override protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == FILE_REQUEST && uploadCallback != null) {
            Uri[] result = WebChromeClient.FileChooserParams.parseResult(resultCode, data); uploadCallback.onReceiveValue(result); uploadCallback = null;
        }
    }
    @Override public void onBackPressed() { if (web != null && web.canGoBack()) web.goBack(); else super.onBackPressed(); }
    @Override protected void onDestroy() { if (uploadCallback != null) uploadCallback.onReceiveValue(null); if (web != null) { web.stopLoading(); web.destroy(); } super.onDestroy(); }
}
