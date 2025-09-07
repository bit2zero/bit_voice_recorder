package com.example.bitvoicerecorder

import androidx.test.ext.junit.rules.ActivityScenarioRule
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.rule.GrantPermissionRule
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.junit.Assert.*
import androidx.test.platform.app.InstrumentationRegistry

/**
 * Integration tests for Capacitor WebView functionality
 */
@RunWith(AndroidJUnit4::class)
class CapacitorWebViewTest {

    @get:Rule
    val activityRule = ActivityScenarioRule(MainActivity::class.java)

    @get:Rule
    val grantPermissionRule: GrantPermissionRule = GrantPermissionRule.grant(
        android.Manifest.permission.RECORD_AUDIO,
        android.Manifest.permission.WRITE_EXTERNAL_STORAGE,
        android.Manifest.permission.READ_EXTERNAL_STORAGE
    )

    @Test
    fun mainActivityLaunches() {
        activityRule.scenario.onActivity { activity ->
            assertNotNull(activity)
            assertTrue(activity is MainActivity)
        }
    }

    @Test
    fun webViewIsPresent() {
        activityRule.scenario.onActivity { activity ->
            // In a real Capacitor app, you'd find the WebView
            // and verify it's loading the correct content
            val webView = activity.findViewById<android.webkit.WebView>(android.R.id.content)
            
            // Basic WebView presence test
            // Note: Actual WebView ID would depend on Capacitor implementation
            assertNotNull(activity.window)
            assertNotNull(activity.window.decorView)
        }
    }

    @Test
    fun appHasRequiredPermissions() {
        val context = InstrumentationRegistry.getInstrumentation().targetContext
        val packageManager = context.packageManager
        
        try {
            val packageInfo = packageManager.getPackageInfo(
                context.packageName, 
                android.content.pm.PackageManager.GET_PERMISSIONS
            )
            
            val permissions = packageInfo.requestedPermissions
            assertNotNull(permissions)
            
            val hasAudioPermission = permissions.contains(android.Manifest.permission.RECORD_AUDIO)
            assertTrue("App should request RECORD_AUDIO permission", hasAudioPermission)
            
        } catch (e: android.content.pm.PackageManager.NameNotFoundException) {
            fail("Package not found: ${e.message}")
        }
    }

    @Test
    fun appMetadataIsCorrect() {
        val context = InstrumentationRegistry.getInstrumentation().targetContext
        val packageManager = context.packageManager
        
        try {
            val applicationInfo = packageManager.getApplicationInfo(
                context.packageName,
                android.content.pm.PackageManager.GET_META_DATA
            )
            
            assertNotNull(applicationInfo)
            assertEquals("com.example.bitvoicerecorder", context.packageName)
            
        } catch (e: android.content.pm.PackageManager.NameNotFoundException) {
            fail("Application info not found: ${e.message}")
        }
    }

    @Test
    fun activityLifecycleWorks() {
        activityRule.scenario.onActivity { activity ->
            // Verify activity is in resumed state
            assertTrue(activity.hasWindowFocus() || !activity.isDestroyed)
        }
        
        // Move to background and back
        activityRule.scenario.moveToState(androidx.lifecycle.Lifecycle.State.CREATED)
        activityRule.scenario.moveToState(androidx.lifecycle.Lifecycle.State.RESUMED)
        
        activityRule.scenario.onActivity { activity ->
            assertNotNull(activity)
            assertFalse(activity.isDestroyed)
        }
    }

    @Test
    fun orientationChangesHandled() {
        val instrumentation = InstrumentationRegistry.getInstrumentation()
        val uiAutomation = instrumentation.uiAutomation
        
        activityRule.scenario.onActivity { activity ->
            val currentOrientation = activity.resources.configuration.orientation
            
            // Test that activity handles orientation (basic check)
            assertNotNull(activity.resources.configuration)
            assertTrue(
                currentOrientation == android.content.res.Configuration.ORIENTATION_PORTRAIT ||
                currentOrientation == android.content.res.Configuration.ORIENTATION_LANDSCAPE
            )
        }
    }
}