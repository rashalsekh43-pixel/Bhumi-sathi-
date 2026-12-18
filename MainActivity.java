package in.bhumisathi.app;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

public class MainActivity extends Activity {
    private static final int GREEN = Color.rgb(21, 59, 53);
    private static final int GREEN2 = Color.rgb(35, 107, 85);
    private static final int BG = Color.rgb(247, 247, 241);
    private static final int INK = Color.rgb(31, 43, 39);
    private static final int MUTED = Color.rgb(111, 124, 117);
    private LinearLayout root, content, bottom;
    private boolean bengali = false;
    private String page = "home";

    private String t(String en, String bn) { return bengali ? bn : en; }
    private int dp(float v) { return (int)(v * getResources().getDisplayMetrics().density + 0.5f); }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(BG);
        getWindow().setNavigationBarColor(Color.WHITE);
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        bengali = getPreferences(MODE_PRIVATE).getBoolean("bengali", false);
        buildShell(); showHome();
    }

    private GradientDrawable shape(int color, int radius, int strokeColor, int strokeDp) {
        GradientDrawable d = new GradientDrawable(); d.setColor(color); d.setCornerRadius(dp(radius));
        if (strokeDp > 0) d.setStroke(dp(strokeDp), strokeColor); return d;
    }
    private TextView text(String value, int size, int color, boolean bold) {
        TextView v = new TextView(this); v.setText(value); v.setTextSize(size); v.setTextColor(color);
        if (bold) v.setTypeface(Typeface.DEFAULT, Typeface.BOLD); return v;
    }
    private LinearLayout column() { LinearLayout l = new LinearLayout(this); l.setOrientation(LinearLayout.VERTICAL); return l; }
    private LinearLayout row() { LinearLayout l = new LinearLayout(this); l.setOrientation(LinearLayout.HORIZONTAL); l.setGravity(Gravity.CENTER_VERTICAL); return l; }
    private void buildShell() {
        root = column(); root.setBackgroundColor(BG); setContentView(root);
        content = column();
        root.addView(content, new LinearLayout.LayoutParams(-1, 0, 1));
        bottom = row(); bottom.setBackgroundColor(Color.WHITE); bottom.setElevation(dp(10));
        root.addView(bottom, new LinearLayout.LayoutParams(-1, dp(64)));
        drawBottom();
    }
    private void drawBottom() {
        bottom.removeAllViews();
        addNav(t("Home", "হোম"), "⌂", "home");
        addNav(t("Services", "পরিষেবা"), "▦", "services");
        addNav(t("Help", "সাহায্য"), "?", "help");
        addNav(t("Settings", "সেটিংস"), "⚙", "settings");
    }
    private void addNav(String label, String symbol, String target) {
        LinearLayout item = column(); item.setGravity(Gravity.CENTER); item.setPadding(0, dp(6), 0, dp(4));
        int c = page.equals(target) ? GREEN2 : MUTED;
        TextView icon = text(symbol, 22, c, true); icon.setGravity(Gravity.CENTER);
        TextView name = text(label, 11, c, page.equals(target)); name.setGravity(Gravity.CENTER);
        item.addView(icon); item.addView(name);
        item.setOnClickListener(v -> { page = target; drawBottom(); if (target.equals("home")) showHome(); else if (target.equals("services")) showServices(); else if (target.equals("help")) showHelp(); else showSettings(); });
        bottom.addView(item, new LinearLayout.LayoutParams(0, -1, 1));
    }
    private ScrollView pageScroll() {
        content.removeAllViews(); ScrollView s = new ScrollView(this); s.setFillViewport(true);
        content.addView(s, new LinearLayout.LayoutParams(-1, -1)); return s;
    }
    private LinearLayout pageBody(ScrollView s) {
        LinearLayout b = column(); b.setPadding(dp(20), dp(18), dp(20), dp(28)); s.addView(b); return b;
    }
    private void header(LinearLayout body, String title, String sub) {
        LinearLayout r = row();
        TextView brand = text("BHUMI SATHI", 11, GREEN2, true); brand.setLetterSpacing(.12f);
        r.addView(brand, new LinearLayout.LayoutParams(0, -2, 1));
        TextView lang = text(bengali ? "বাংলা  |  EN" : "EN  |  বাংলা", 12, GREEN, true);
        lang.setPadding(dp(12), dp(8), dp(12), dp(8)); lang.setBackground(shape(Color.WHITE, 20, 0xFFE4E8E1, 1));
        lang.setOnClickListener(v -> toggleLanguage()); r.addView(lang); body.addView(r);
        TextView h = text(title, 26, INK, true); h.setPadding(0, dp(22), 0, dp(4)); body.addView(h);
        TextView st = text(sub, 13, MUTED, false); body.addView(st);
    }
    private void section(LinearLayout body, String title, String action) {
        LinearLayout r = row(); TextView a = text(title, 17, INK, true); r.addView(a, new LinearLayout.LayoutParams(0, -2, 1));
        if (action != null) r.addView(text(action, 12, GREEN2, true));
        r.setPadding(0, dp(24), 0, dp(12)); body.addView(r);
    }
    private void card(LinearLayout parent, String symbol, String title, String desc, Runnable click) {
        LinearLayout c = column(); c.setPadding(dp(14), dp(14), dp(14), dp(14)); c.setBackground(shape(Color.WHITE, 18, 0xFFE8EAE3, 1));
        TextView ic = text(symbol, 23, GREEN2, true); ic.setGravity(Gravity.CENTER); ic.setBackground(shape(0xFFEAF2EC, 13, 0, 0));
        c.addView(ic, new LinearLayout.LayoutParams(dp(44), dp(44)));
        TextView h = text(title, 14, INK, true); h.setPadding(0, dp(12), 0, dp(4)); c.addView(h);
        TextView d = text(desc, 11, MUTED, false); c.addView(d);
        c.setOnClickListener(v -> click.run());
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(0, -2, 1); p.setMargins(dp(4), dp(4), dp(4), dp(4)); parent.addView(c, p);
    }
    private void openPortal(String service) {
        Intent i = new Intent(this, PortalActivity.class); i.putExtra("service", service); startActivity(i);
    }
    private void showHome() {
        ScrollView s = pageScroll(); LinearLayout b = pageBody(s);
        header(b, t("Land services, made simpler.", "জমির পরিষেবা, এখন আরও সহজ।"), t("A helpful companion for West Bengal land services.", "পশ্চিমবঙ্গের ভূমি পরিষেবার সহজ সহায়ক।"));
        LinearLayout hero = column(); hero.setPadding(dp(18), dp(18), dp(18), dp(18)); hero.setBackground(shape(GREEN, 22, 0, 0));
        TextView tag = text(t("WEST BENGAL LAND SERVICES", "পশ্চিমবঙ্গ ভূমি পরিষেবা"), 10, 0xFFD8E9DE, true); tag.setLetterSpacing(.08f); hero.addView(tag);
        TextView ht = text(t("Your land information,\none simpler starting point.", "আপনার জমির তথ্য,\nএকটি সহজ সূচনা।"), 21, Color.WHITE, true); ht.setPadding(0, dp(10), 0, dp(8)); hero.addView(ht);
        TextView hs = text(t("Continue to the official BanglarBhumi portal for government services.", "সরকারি পরিষেবার জন্য অফিসিয়াল বাংলারভূমি পোর্টালে যান।"), 12, 0xFFE2EEE7, false); hero.addView(hs);
        Button go = new Button(this); go.setText(t("Open official portal  →", "অফিসিয়াল পোর্টাল খুলুন  →")); go.setTextColor(GREEN); go.setAllCaps(false); go.setBackground(shape(Color.WHITE, 12, 0, 0));
        LinearLayout.LayoutParams gp = new LinearLayout.LayoutParams(-1, dp(48)); gp.setMargins(0, dp(16), 0, 0); hero.addView(go, gp); go.setOnClickListener(v -> openPortal("BanglarBhumi"));
        LinearLayout.LayoutParams hp = new LinearLayout.LayoutParams(-1, -2); hp.setMargins(0, dp(22), 0, 0); b.addView(hero, hp);
        section(b, t("Popular services", "জনপ্রিয় পরিষেবা"), t("View all", "সব দেখুন"));
        serviceRows(b, true);
        section(b, t("Before you begin", "শুরু করার আগে"), null);
        TextView note = text(t("Keep your district, block, mouza and plot or khatian details ready. Some official services may require login, CAPTCHA or payment on the government portal.", "জেলা, ব্লক, মৌজা এবং প্লট বা খতিয়ানের তথ্য প্রস্তুত রাখুন। কিছু সরকারি পরিষেবার জন্য পোর্টালে লগইন, CAPTCHA বা পেমেন্ট লাগতে পারে।"), 12, MUTED, false);
        note.setPadding(dp(14), dp(14), dp(14), dp(14)); note.setBackground(shape(0xFFF0F2EA, 14, 0, 0)); b.addView(note);
        TextView disclaimer = text(t("Independent companion app · Not an official government app", "স্বতন্ত্র সহায়ক অ্যাপ · সরকারি অ্যাপ নয়"), 10, MUTED, false); disclaimer.setGravity(Gravity.CENTER); disclaimer.setPadding(0, dp(20), 0, 0); b.addView(disclaimer);
    }
    private void serviceRows(LinearLayout body, boolean compact) {
        String[][] data = {
            {"⌕", t("Know Your Property", "আপনার সম্পত্তি জানুন"), t("Find plot and land record details", "প্লট ও জমির রেকর্ডের তথ্য")},
            {"▤", t("ROR / Khatian", "আর.ও.আর / খতিয়ান"), t("Record of Rights services", "স্বত্বলিপি সংক্রান্ত পরিষেবা")},
            {"⌖", t("Plot Map", "প্লট ম্যাপ"), t("Plot and mouza map services", "প্লট ও মৌজা ম্যাপ পরিষেবা")},
            {"⇄", t("Mutation", "মিউটেশন"), t("Ownership record update", "মালিকানার রেকর্ড হালনাগাদ")},
            {"▧", t("Conversion", "কনভার্সন"), t("Land-use conversion services", "জমির শ্রেণি পরিবর্তন পরিষেবা")},
            {"₹", t("Revenue Payment", "ভূমি রাজস্ব প্রদান"), t("Official revenue payment", "সরকারি ভূমি রাজস্ব প্রদান")}
        };
        for (int i = 0; i < data.length; i += 2) {
            LinearLayout r = row(); final String name1 = data[i][1]; card(r, data[i][0], data[i][1], data[i][2], () -> openPortal(name1));
            final String name2 = data[i+1][1]; card(r, data[i+1][0], data[i+1][1], data[i+1][2], () -> openPortal(name2));
            body.addView(r);
            if (compact && i >= 1) break;
        }
    }
    private void showServices() {
        ScrollView s = pageScroll(); LinearLayout b = pageBody(s);
        header(b, t("All services", "সমস্ত পরিষেবা"), t("Choose a service to continue on the official portal.", "অফিসিয়াল পোর্টালে এগোতে একটি পরিষেবা বেছে নিন।"));
        serviceRows(b, false);
        String[][] extra = {{"Application Status", "আবেদনের অবস্থা"}, {"Warish Application", "ওয়ারিশ আবেদন"}, {"No Due Certificate", "নো ডিউ সার্টিফিকেট"}, {"Public Grievance", "জনঅভিযোগ"}, {"Mouza Information", "মৌজা তথ্য"}, {"Plot Index (PI)", "প্লট ইনডেক্স (PI)"}};
        for (String[] e : extra) {
            TextView v = text("›   " + (bengali ? e[1] : e[0]) + "     ↗", 14, INK, true); v.setPadding(dp(14), dp(16), dp(14), dp(16)); v.setBackground(shape(Color.WHITE, 12, 0xFFE8EAE3, 1));
            LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-1, -2); p.setMargins(0, dp(5), 0, dp(5)); b.addView(v, p); v.setOnClickListener(x -> openPortal(bengali ? e[1] : e[0]));
        }
        TextView disclaimer = text(t("Services are provided by the Government portal. Availability and requirements may change.", "পরিষেবাগুলি সরকারি পোর্টাল দ্বারা পরিচালিত। প্রাপ্যতা ও শর্ত পরিবর্তিত হতে পারে।"), 11, MUTED, false); disclaimer.setPadding(0, dp(14), 0, 0); b.addView(disclaimer);
    }
    private void showHelp() {
        ScrollView s = pageScroll(); LinearLayout b = pageBody(s);
        header(b, t("How can we help?", "কীভাবে সাহায্য করতে পারি?"), t("Simple guidance before visiting the government portal.", "সরকারি পোর্টালে যাওয়ার আগে সহজ নির্দেশিকা।"));
        faq(b, t("What details should I keep ready?", "কোন তথ্য প্রস্তুত রাখব?"), t("Usually district, block, mouza and plot number or khatian number. The exact details depend on the service.", "সাধারণত জেলা, ব্লক, মৌজা এবং প্লট নম্বর বা খতিয়ান নম্বর। পরিষেবা অনুযায়ী তথ্য আলাদা হতে পারে।"));
        faq(b, t("Is Bhumi Sathi a government app?", "ভূমি সাথী কি সরকারি অ্যাপ?"), t("No. Bhumi Sathi is an independent companion interface and is not affiliated with or endorsed by the Government of West Bengal.", "না। ভূমি সাথী একটি স্বতন্ত্র সহায়ক ইন্টারফেস। পশ্চিমবঙ্গ সরকারের সঙ্গে এর কোনো অনুমোদিত সম্পর্ক নেই।"));
        faq(b, t("Where are my applications processed?", "আমার আবেদন কোথায় প্রক্রিয়াকরণ হয়?"), t("Applications, records, payments and official decisions remain on the government portal. Bhumi Sathi does not process or approve them.", "আবেদন, রেকর্ড, পেমেন্ট ও সরকারি সিদ্ধান্ত সরকারি পোর্টালেই পরিচালিত হয়। ভূমি সাথী এগুলি প্রক্রিয়াকরণ বা অনুমোদন করে না।"));
        faq(b, t("What if the portal does not open?", "পোর্টাল না খুললে কী করব?"), t("Check your internet connection and try again later. You can also open the official site in your browser.", "ইন্টারনেট সংযোগ পরীক্ষা করে পরে আবার চেষ্টা করুন। চাইলে ব্রাউজারেও অফিসিয়াল সাইট খুলতে পারেন।"));
        Button portal = new Button(this); portal.setText(t("Visit official BanglarBhumi", "অফিসিয়াল বাংলারভূমি দেখুন")); portal.setAllCaps(false); portal.setOnClickListener(v -> openPortal("BanglarBhumi")); b.addView(portal);
    }
    private void faq(LinearLayout b, String q, String a) {
        LinearLayout c = column(); c.setPadding(dp(15), dp(14), dp(15), dp(14)); c.setBackground(shape(Color.WHITE, 14, 0xFFE8EAE3, 1));
        c.addView(text(q, 14, INK, true)); TextView answer = text(a, 12, MUTED, false); answer.setPadding(0, dp(8), 0, 0); c.addView(answer);
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-1, -2); p.setMargins(0, dp(8), 0, dp(8)); b.addView(c, p);
    }
    private void showSettings() {
        ScrollView s = pageScroll(); LinearLayout b = pageBody(s);
        header(b, t("Settings", "সেটিংস"), t("Make Bhumi Sathi work the way you prefer.", "আপনার পছন্দ অনুযায়ী ভূমি সাথী ব্যবহার করুন।"));
        section(b, t("Language", "ভাষা"), null);
        settingRow(b, t("English", "ইংরেজি"), "EN", !bengali, () -> setLanguage(false));
        settingRow(b, t("বাংলা", "বাংলা"), "অ আ", bengali, () -> setLanguage(true));
        section(b, t("Official website", "অফিসিয়াল ওয়েবসাইট"), null);
        settingRow(b, "BanglarBhumi", "↗", false, () -> openPortal("BanglarBhumi"));
        section(b, t("About", "পরিচিতি"), null);
        TextView about = text(t("Bhumi Sathi is an independent companion app designed to make it easier to navigate public land-service information. It does not store land records, collect government passwords or make decisions on applications.", "ভূমি সাথী সরকারি ভূমি পরিষেবার তথ্য খুঁজে পেতে সাহায্য করার জন্য তৈরি একটি স্বতন্ত্র অ্যাপ। এটি জমির রেকর্ড সংরক্ষণ করে না, সরকারি পাসওয়ার্ড সংগ্রহ করে না বা আবেদনের সিদ্ধান্ত নেয় না।"), 12, MUTED, false);
        about.setPadding(dp(14), dp(14), dp(14), dp(14)); about.setBackground(shape(Color.WHITE, 14, 0xFFE8EAE3, 1)); b.addView(about);
        TextView version = text("Bhumi Sathi  ·  Version 1.0.0", 11, MUTED, false); version.setGravity(Gravity.CENTER); version.setPadding(0, dp(24), 0, 0); b.addView(version);
    }
    private void settingRow(LinearLayout b, String title, String trailing, boolean selected, Runnable action) {
        LinearLayout r = row(); TextView l = text(title, 14, INK, true); r.addView(l, new LinearLayout.LayoutParams(0, -2, 1));
        TextView right = text(selected ? "✓" : trailing, 14, GREEN2, true); r.addView(right);
        r.setPadding(dp(15), dp(16), dp(15), dp(16)); r.setBackground(shape(Color.WHITE, 12, 0xFFE8EAE3, 1));
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-1, -2); p.setMargins(0, dp(4), 0, dp(4)); b.addView(r, p); r.setOnClickListener(v -> action.run());
    }
    private void toggleLanguage() { setLanguage(!bengali); }
    private void setLanguage(boolean bn) {
        bengali = bn; getPreferences(MODE_PRIVATE).edit().putBoolean("bengali", bn).apply(); drawBottom();
        if (page.equals("home")) showHome(); else if (page.equals("services")) showServices(); else if (page.equals("help")) showHelp(); else showSettings();
        Toast.makeText(this, bn ? "ভাষা বাংলা করা হয়েছে" : "Language set to English", Toast.LENGTH_SHORT).show();
    }
    @Override public void onBackPressed() {
        if (!page.equals("home")) { page = "home"; drawBottom(); showHome(); }
        else super.onBackPressed();
    }
}
