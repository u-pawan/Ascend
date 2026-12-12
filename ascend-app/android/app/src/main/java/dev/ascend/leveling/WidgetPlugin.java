package dev.ascend.leveling;

import android.content.Context;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Receives a small JSON summary from the web layer and redraws the home-screen widgets. */
@CapacitorPlugin(name = "AscendWidget")
public class WidgetPlugin extends Plugin {

    @PluginMethod
    public void update(PluginCall call) {
        String json = call.getString("json");
        if (json == null) {
            call.reject("json is required");
            return;
        }
        Context ctx = getContext();
        ctx.getSharedPreferences(AscendWidgetProvider.PREFS, Context.MODE_PRIVATE)
                .edit().putString(AscendWidgetProvider.KEY, json).apply();
        AscendWidgetProvider.refreshAll(ctx);
        call.resolve();
    }
}
