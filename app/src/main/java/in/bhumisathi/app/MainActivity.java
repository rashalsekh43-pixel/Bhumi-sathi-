package in.bhumisathi.app;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;
import android.widget.Toast;
import java.io.IOException;
import java.io.ByteArrayInputStream;

public final class MainActivity extends Activity {
    private static final String ORIGIN = "https://appassets.androidplatform.net/";
    private WebView web;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        setContentView(web);
        WebSettings settings = web.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                String url = request.getUrl().toString();
                if (url.equals("https://bhumi-sathi.pages.dev/api/portal")) return null;
                if (url.startsWith(ORIGIN)) {
                    String name = request.getUrl().getLastPathSegment();
                    if (name != null && name.matches("[a-zA-Z0-9_-]+[.][a-z0-9]+")) {
                        String ext = name.substring(name.lastIndexOf('.') + 1);
                        String type = "js".equals(ext) ? "application/javascript" :
                            "woff2".equals(ext) ? "font/woff2" : "webmanifest".equals(ext) ?
                            "application/manifest+json" : MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
                        try {
                            return new WebResourceResponse(type, "UTF-8", getAssets().open(name));
                        } catch (IOException ignored) { }
                    }
                }
                return new WebResourceResponse("text/plain", "UTF-8", new ByteArrayInputStream(new byte[0]));
            }

            private boolean navigate(Uri uri) {
                if ("https".equals(uri.getScheme()) && "banglarbhumi.gov.in".equals(uri.getHost())) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, uri));
                    } catch (ActivityNotFoundException e) {
                        Toast.makeText(MainActivity.this, "Install a web browser to open Banglarbhumi.", Toast.LENGTH_LONG).show();
                    }
                }
                return true;
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, String url) { return navigate(Uri.parse(url)); }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) { return navigate(req.getUrl()); }
        });
        String language = getPreferences(MODE_PRIVATE).getBoolean("bengali",false) ? "bn" : "en";
        web.loadUrl(ORIGIN + "index.html?lang=" + language);
    }

    @Override public void onBackPressed() {
        web.evaluateJavascript("window.bhumiBack && window.bhumiBack()", result -> {
            if (!"true".equals(result)) finish();
        });
    }
    @Override protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }
}
