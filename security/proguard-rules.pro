# Production R8 / ProGuard Hardening Rules for Color Sort Master Android APK
# Place or include this file inside android/app/proguard-rules.pro after running `npx cap add android`

# Strong obfuscation & optimization settings
-repackageclasses 'o'
-allowaccessmodification
-overloadaggressively
-optimizations !code/simplification/arithmetic,!code/simplification/cast,!field/*,!class/merging/*

# Keep WebView JS bridges intact for Capacitor Core & Plugins
-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod
-keep class com.getcapacitor.** { *; }
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
-keepclassmembers class * {
    @com.getcapacitor.PluginMethod <methods>;
}
-keepclassmembers class * extends com.getcapacitor.Plugin {
    <init>(...);
}

# Keep main activity entry point
-keep class com.colorsort.puzzle.MainActivity { *; }

# Keep Google Mobile Ads / AdMob plugin classes cleanly
-keep class com.google.android.gms.ads.** { *; }
-keep class com.getcapacitor.community.admob.** { *; }
-dontwarn com.google.android.gms.ads.**

# Strip all Android Log.* calls from release bytecode
-assumenosideeffects class android.util.Log {
    public static boolean isLoggable(java.lang.String, int);
    public static int v(...);
    public static int d(...);
    public static int i(...);
    public static int w(...);
    public static int e(...);
}

