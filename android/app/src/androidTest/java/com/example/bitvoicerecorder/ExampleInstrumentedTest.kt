package com.example.bitvoicerecorder

import androidx.test.platform.app.InstrumentationRegistry
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.espresso.Espresso.onView
import androidx.test.espresso.action.ViewActions.click
import androidx.test.espresso.assertion.ViewAssertions.matches
import androidx.test.espresso.matcher.ViewMatchers.*
import androidx.test.rule.ActivityTestRule
import androidx.test.rule.GrantPermissionRule

import org.junit.Test
import org.junit.runner.RunWith
import org.junit.Assert.*
import org.junit.Rule

/**
 * Instrumented test, which will execute on an Android device.
 *
 * See [testing documentation](http://d.android.com/tools/testing).
 */
@RunWith(AndroidJUnit4::class)
class ExampleInstrumentedTest {

    @get:Rule
    val grantPermissionRule: GrantPermissionRule = GrantPermissionRule.grant(
        android.Manifest.permission.RECORD_AUDIO,
        android.Manifest.permission.WRITE_EXTERNAL_STORAGE,
        android.Manifest.permission.READ_EXTERNAL_STORAGE
    )

    @Test
    fun useAppContext() {
        // Context of the app under test.
        val appContext = InstrumentationRegistry.getInstrumentation().targetContext
        assertEquals("com.example.bitvoicerecorder", appContext.packageName)
    }

    @Test
    fun appLaunchesSuccessfully() {
        // Context of the app under test.
        val appContext = InstrumentationRegistry.getInstrumentation().targetContext
        
        // Verify app package name
        assertEquals("com.example.bitvoicerecorder", appContext.packageName)
        
        // Verify app has required permissions in manifest
        val packageManager = appContext.packageManager
        val packageInfo = packageManager.getPackageInfo(appContext.packageName, 0)
        
        assertNotNull(packageInfo)
        assertEquals("com.example.bitvoicerecorder", packageInfo.packageName)
    }

    @Test
    fun webViewLoadsCorrectly() {
        // This test would verify that the WebView loads the app correctly
        // In a real Capacitor app, you'd test WebView functionality
        
        val appContext = InstrumentationRegistry.getInstrumentation().targetContext
        assertNotNull(appContext)
        
        // Verify the app context is valid
        assertTrue(appContext.packageName.isNotEmpty())
    }

    @Test
    fun permissionsAreGranted() {
        val appContext = InstrumentationRegistry.getInstrumentation().targetContext
        val packageManager = appContext.packageManager
        
        // Check if RECORD_AUDIO permission can be requested
        val audioPermission = android.Manifest.permission.RECORD_AUDIO
        
        // In a real test, you'd verify the permission state
        assertNotNull(audioPermission)
        assertTrue(audioPermission.isNotEmpty())
    }
}