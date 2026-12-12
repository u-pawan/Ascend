package dev.ascend.leveling;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.widget.RemoteViews;
import java.time.LocalDate;
import java.time.LocalTime;
import org.json.JSONObject;

/**
 * Home-screen widget: today's Daily Quest, progress, level, rank and streak.
 * The app writes a summary (see widgetSum() in app.js). If the summary is from an earlier
 * day, the widget shows today's quest from the weekly schedule with nothing done yet.
 */
public class AscendWidgetProvider extends AppWidgetProvider {

    static final String PREFS = "ascend_widget";
    static final String KEY = "summary";

    private static final int INK = 0xFFE4F5FF;
    private static final int DIM = 0xFF8BA7C1;
    private static final int CYAN = 0xFF46D9FF;
    private static final int RED = 0xFFFF5C7A;

    @Override
    public void onUpdate(Context ctx, AppWidgetManager mgr, int[] ids) {
        RemoteViews v = build(ctx);
        for (int id : ids) mgr.updateAppWidget(id, v);
    }

    static void refreshAll(Context ctx) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
        int[] ids = mgr.getAppWidgetIds(new ComponentName(ctx, AscendWidgetProvider.class));
        if (ids.length == 0) return;
        RemoteViews v = build(ctx);
        for (int id : ids) mgr.updateAppWidget(id, v);
    }

    static RemoteViews build(Context ctx) {
        RemoteViews v = new RemoteViews(ctx.getPackageName(), R.layout.widget_quest);

        Intent open = new Intent(Intent.ACTION_VIEW, Uri.parse("ascend://quests"), ctx, MainActivity.class);
        open.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pi = PendingIntent.getActivity(ctx, 0, open,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        v.setOnClickPendingIntent(R.id.w_root, pi);

        String json = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KEY, null);
        try {
            if (json == null) throw new IllegalStateException("no summary yet");
            JSONObject o = new JSONObject(json);
            LocalDate today = LocalDate.now();
            boolean fresh = today.toString().equals(o.optString("date"));

            String quest, sub;
            int done, total;
            boolean cleared;
            if (fresh) {
                quest = o.optString("quest");
                sub = o.optString("sub");
                done = o.optInt("done");
                total = o.optInt("total");
                cleared = o.optBoolean("cleared");
            } else {
                // JS getDay(): Sunday = 0. Java: Monday = 1 ... Sunday = 7.
                JSONObject w = o.getJSONArray("week").getJSONObject(today.getDayOfWeek().getValue() % 7);
                quest = w.optString("n");
                sub = w.optString("sub");
                done = 0;
                total = w.optInt("total");
                cleared = false;
            }

            v.setTextViewText(R.id.w_level, "LV " + o.optInt("level") + " · " + o.optString("rank") + "-RANK");
            v.setTextViewText(R.id.w_quest, quest);
            v.setTextViewText(R.id.w_sub, sub);
            v.setProgressBar(R.id.w_bar, Math.max(1, total), Math.min(done, Math.max(1, total)), false);
            int streak = o.optInt("streak");
            v.setTextViewText(R.id.w_streak, streak > 0 ? "STREAK " + streak : "");

            String status;
            int color;
            if (cleared) {
                status = "QUEST CLEARED";
                color = CYAN;
            } else {
                LocalTime now = LocalTime.now();
                int mins = 24 * 60 - (now.getHour() * 60 + now.getMinute());
                status = done + " / " + total + " done · penalty in " + (mins / 60) + " h " + (mins % 60) + " m";
                color = mins <= 180 ? RED : INK;
            }
            v.setTextViewText(R.id.w_status, status);
            v.setTextColor(R.id.w_status, color);
        } catch (Exception e) {
            v.setTextViewText(R.id.w_level, "");
            v.setTextViewText(R.id.w_quest, "Ascend");
            v.setTextViewText(R.id.w_sub, "Open the app to bind to the System.");
            v.setProgressBar(R.id.w_bar, 1, 0, false);
            v.setTextViewText(R.id.w_streak, "");
            v.setTextViewText(R.id.w_status, "");
        }
        return v;
    }
}
