package expo.modules.textintent

import android.content.Intent
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/**
 * Entrega a JavaScript el texto que llega desde otra app:
 * - "Okruchy" en el menú que aparece al seleccionar texto (ACTION_PROCESS_TEXT).
 * - Compartir texto con la app (ACTION_SEND con text/plain).
 */
class TextIntentModule : Module() {
  /** El intent con el que se abrió la app y que ya se leyó, para no devolverlo dos veces. */
  private var consumed: Intent? = null

  override fun definition() = ModuleDefinition {
    Name("TextIntent")

    Events("onText")

    // Texto con el que se abrió la app desde cero.
    Function("getInitialText") { initialText() }

    // Texto que llega con la app ya abierta.
    OnNewIntent { intent ->
      textFrom(intent)?.let { sendEvent("onText", mapOf("text" to it)) }
    }
  }

  private fun initialText(): String? {
    val intent = appContext.currentActivity?.intent ?: return null
    if (intent === consumed) return null
    consumed = intent
    // Al volver desde Recientes Android repite el intent original: no es un texto nuevo.
    if (intent.flags and Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY != 0) return null
    return textFrom(intent)
  }

  private fun textFrom(intent: Intent?): String? {
    if (intent == null) return null
    val text = when (intent.action) {
      Intent.ACTION_PROCESS_TEXT -> intent.getCharSequenceExtra(Intent.EXTRA_PROCESS_TEXT)
      Intent.ACTION_SEND ->
        if (intent.type?.startsWith("text/") == true) intent.getCharSequenceExtra(Intent.EXTRA_TEXT) else null
      else -> null
    }
    return text?.toString()?.trim()?.takeIf { it.isNotEmpty() }
  }
}
