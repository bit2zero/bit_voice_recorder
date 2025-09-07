package com.example.bitvoicerecorder

import org.junit.Test
import org.junit.Assert.*
import org.junit.Before
import org.mockito.Mock
import org.mockito.MockitoAnnotations
import org.mockito.Mockito.*

/**
 * Example local unit test, which will execute on the development machine (host).
 *
 * See [testing documentation](http://d.android.com/tools/testing).
 */
class ExampleUnitTest {

    @Before
    fun setUp() {
        MockitoAnnotations.openMocks(this)
    }

    @Test
    fun addition_isCorrect() {
        assertEquals(4, 2 + 2)
    }

    @Test
    fun string_concatenation_isCorrect() {
        val result = "Bit" + " Voice " + "Recorder"
        assertEquals("Bit Voice Recorder", result)
    }

    @Test
    fun list_operations_work() {
        val recordings = mutableListOf<String>()
        recordings.add("Recording 1")
        recordings.add("Recording 2")
        
        assertEquals(2, recordings.size)
        assertTrue(recordings.contains("Recording 1"))
        assertTrue(recordings.contains("Recording 2"))
    }
}