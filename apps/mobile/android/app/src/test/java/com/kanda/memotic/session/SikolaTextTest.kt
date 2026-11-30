package com.kanda.memotic.session

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class SikolaTextTest {
    @Test
    fun sesskeyFromHiddenInputOrLink() {
        assertEquals("AbC123xyZ0", SikolaText.sesskey("""<form><input type="hidden" name="sesskey" value="AbC123xyZ0"></form>"""))
        assertEquals("AbC123xyZ0", SikolaText.sesskey("""<input value="AbC123xyZ0" name="sesskey" type="hidden">"""))
        assertEquals("Q1w2E3r4T5", SikolaText.sesskey("""<a href="https://somas.ouk.ac.ke/login/logout.php?sesskey=Q1w2E3r4T5">Keluar</a>"""))
        assertNull(SikolaText.sesskey("""<form action="/login/index.php"><input name="password" type="password"></form>"""))
        assertNull(SikolaText.sesskey("""<input name="sesskey" value="short">"""))
    }

    @Test
    fun cookieValue() {
        val header = "MOODLEID1_=x; MoodleSession=abcdef123456; BIGipServer=y"
        assertEquals("abcdef123456", SikolaText.cookieValue(header, "MoodleSession"))
        assertNull(SikolaText.cookieValue("other=1", "MoodleSession"))
        assertNull(SikolaText.cookieValue(null, "MoodleSession"))
    }

    @Test
    fun signedInPagesExcludeTheLoginFlow() {
        assertTrue(Sikola.isSignedInPage("https://somas.ouk.ac.ke/my/"))
        assertTrue(Sikola.isSignedInPage("https://somas.ouk.ac.ke/"))
        assertFalse(Sikola.isSignedInPage("https://somas.ouk.ac.ke/login/index.php"))
        assertFalse(Sikola.isSignedInPage("https://somas.ouk.ac.ke/login"))
        assertFalse(Sikola.isSignedInPage("http://somas.ouk.ac.ke/my/"))
        assertFalse(Sikola.isSignedInPage("https://neosia.unhas.ac.id/"))
        assertFalse(Sikola.isSignedInPage(null))
    }
}
