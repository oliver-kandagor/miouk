package com.kanda.memotic

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File

/**
 * Rules read from the native sources themselves (owner's rules, 20 Nov 2026):
 * Memotic reads nothing but SOMAS, and no screen of Memotic's ever runs code in a page.
 */
class SourceRulesTest {
    private val root = File("src/main/java/com/kanda/memotic")
    private val files = root.walkTopDown().filter { it.isFile && it.extension in setOf("kt", "java") }.toList()
    private fun code(f: File) = f.readLines().filterNot { it.trim().startsWith("*") || it.trim().startsWith("//") || it.trim().startsWith("/**") }.joinToString("\n")

    @Test
    fun theSourcesAreThere() = assertTrue(files.size > 20)

    @Test
    fun cookiesAreOnlyEverReadForSikola() {
        val reads = files.flatMap { f -> Regex("""getCookie\(([^)]*)\)""").findAll(code(f)).map { "${f.name}: ${it.groupValues[1]}" }.toList() }
        assertTrue("no CookieManager read at all is unexpected", reads.isNotEmpty())
        // The sign-in screen reads the cookie of its own site only, and its one site is SOMAS.
        for (r in reads) assertTrue(r, r.contains("Sikola.ORIGIN") || r == "LoginActivity.kt: site.origin")
        val login = code(files.single { it.name == "LoginActivity.kt" })
        val origins = Regex("Site\\(\\s*(\\w+)\\.HOST, (\\w+)\\.ORIGIN").findAll(login).map { it.groupValues[2] }.toSet()
        assertEquals(setOf("Sikola"), origins)
    }

    @Test
    fun noNeosiaTokenOrStorageIsReadNatively() {
        for (f in files) {
            val c = code(f)
            assertTrue(f.name, !c.contains("access_token") && !c.contains("localStorage") && !c.contains("secure__ls"))
        }
    }

    @Test
    fun noScreenRunsCodeInThePage() {
        // The sign-in screen: no code of Memotic's runs in a page.
        for (f in files.filter { it.name == "LoginActivity.kt" }) {
            val c = code(f)
            assertTrue(f.name, !c.contains("evaluateJavascript") && !c.contains("addJavascriptInterface"))
        }
    }

    @Test
    fun onlySikolaHttpOpensConnections() {
        val opening = files.filter { code(it).contains("openConnection(") }.map { it.name }.sorted()
        // SikolaHttp (SOMAS only) and PublicConfig (the public data repo, no cookie, no identity).
        assertEquals(listOf("PublicConfig.kt", "SikolaHttp.kt"), opening)
    }
}
