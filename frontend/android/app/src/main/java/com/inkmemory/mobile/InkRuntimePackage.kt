// [Input] React Native runtime requests and text supplied by explicit copy actions.
// [Output] Startup capability rejection and a Promise for one Android clipboard write.
// [Pos] Android InkRuntime bridge registered by MainApplication.
// [Sync] 2026-12-20: Support the shared copyText action independently of runtime readiness.
package com.inkmemory.mobile

import android.content.ClipData
import android.content.ClipDescription
import android.content.ClipboardManager
import android.os.Build
import android.os.PersistableBundle
import com.facebook.react.ReactPackage
import com.facebook.react.bridge.*
import com.facebook.react.uimanager.ViewManager

class InkRuntimePackage : ReactPackage {
    override fun createNativeModules(context: ReactApplicationContext) = listOf(InkRuntime(context))
    override fun createViewManagers(context: ReactApplicationContext): List<ViewManager<*, *>> = emptyList()
}
class InkRuntime(context: ReactApplicationContext) : ReactContextBaseJavaModule(context) {
    override fun getName() = "InkRuntime"

    @ReactMethod fun ensureStarted(promise: Promise) {
        promise.reject("CAPABILITY_UNAVAILABLE", "Android 端侧 Python 和 Claude 运行库等待资格验证。")
    }

    @ReactMethod
    fun copyText(text: String, promise: Promise) {
        try {
            val clipboard = checkNotNull(reactApplicationContext.getSystemService(ClipboardManager::class.java))
            val clip = ClipData.newPlainText(null, text)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                clip.description.extras = PersistableBundle().apply {
                    putBoolean(ClipDescription.EXTRA_IS_SENSITIVE, true)
                }
            }
            clipboard.setPrimaryClip(clip)
        } catch (_: RuntimeException) {
            promise.reject("CLIPBOARD_WRITE_FAILED", "复制失败，请重试。")
            return
        }
        promise.resolve(null)
    }
}
