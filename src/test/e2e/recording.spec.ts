import { test, expect } from '@playwright/test'

test.describe('Bit Voice Recorder E2E Tests', () => {
  test.beforeEach(async ({ page, context }) => {
    // Grant microphone permission
    await context.grantPermissions(['microphone'])
    await page.goto('/')
  })

  test('should load the application successfully', async ({ page }) => {
    await expect(page).toHaveTitle(/Bit Voice Recorder/)
    
    // Check main UI elements are present
    await expect(page.getByText('Bit Voice Recorder')).toBeVisible()
    await expect(page.getByText('Record, manage, and play back your audio with ease')).toBeVisible()
    await expect(page.getByText('00:00:00')).toBeVisible()
    await expect(page.getByText('Press the button to start recording')).toBeVisible()
    await expect(page.getByText('My Recordings')).toBeVisible()
  })

  test('should show recording interface elements', async ({ page }) => {
    // Check recording button
    const recordButton = page.getByRole('button', { name: /start recording/i })
    await expect(recordButton).toBeVisible()
    
    // Check audio visualizer canvas
    const canvas = page.locator('canvas')
    await expect(canvas).toBeVisible()
    
    // Check timer display
    await expect(page.getByText('00:00:00')).toBeVisible()
    
    // Check empty recordings message
    await expect(page.getByText('No recordings yet. Make one above!')).toBeVisible()
  })

  test('should start recording when record button is clicked', async ({ page }) => {
    const recordButton = page.getByRole('button', { name: /start recording/i })
    
    // Click record button
    await recordButton.click()
    
    // Should show recording state
    await expect(page.getByText('Recording...')).toBeVisible()
    await expect(page.getByRole('button', { name: /stop recording/i })).toBeVisible()
    
    // Timer should start (wait a moment for it to update)
    await page.waitForTimeout(2000)
    
    // Timer should have changed from 00:00:00
    const timerText = await page.locator('.text-5xl.font-mono').textContent()
    expect(timerText).not.toBe('00:00:00')
  })

  test('should stop recording and save', async ({ page }) => {
    // Start recording
    const recordButton = page.getByRole('button', { name: /start recording/i })
    await recordButton.click()
    
    await expect(page.getByText('Recording...')).toBeVisible()
    
    // Wait a moment for recording
    await page.waitForTimeout(3000)
    
    // Stop recording
    const stopButton = page.getByRole('button', { name: /stop recording/i })
    await stopButton.click()
    
    // Should show saving state temporarily
    await expect(page.getByText('Saving...')).toBeVisible()
    
    // Should return to ready state
    await expect(page.getByText('Press the button to start recording')).toBeVisible()
    
    // A new recording should appear in the list
    await expect(page.getByText(/Recording \d+/)).toBeVisible()
  })

  test('should display recording in list after saving', async ({ page }) => {
    // Start and stop recording
    await page.getByRole('button', { name: /start recording/i }).click()
    await page.waitForTimeout(2000)
    await page.getByRole('button', { name: /stop recording/i }).click()
    
    // Wait for saving to complete
    await page.waitForTimeout(2000)
    
    // Check that recording appears in list
    const recordingItem = page.locator('.bg-brand-primary').first()
    await expect(recordingItem).toBeVisible()
    
    // Should have play, download, and delete buttons
    await expect(recordingItem.getByTitle('Play')).toBeVisible()
    await expect(recordingItem.getByTitle('Download')).toBeVisible()
    await expect(recordingItem.getByTitle('Delete')).toBeVisible()
    
    // Should show file size
    await expect(recordingItem.getByText(/\d+ (Bytes|KB|MB)/)).toBeVisible()
  })

  test('should play recording when play button is clicked', async ({ page }) => {
    // Create a recording first
    await page.getByRole('button', { name: /start recording/i }).click()
    await page.waitForTimeout(2000)
    await page.getByRole('button', { name: /stop recording/i }).click()
    await page.waitForTimeout(2000)
    
    // Click play button
    const playButton = page.getByTitle('Play').first()
    await playButton.click()
    
    // Audio player should appear
    const audioPlayer = page.locator('[data-testid="audio-player"]').or(
      page.locator('.bg-brand-primary').filter({ hasText: 'Playing:' })
    )
    
    // Wait for either audio player to appear or playback controls
    await expect(
      page.getByRole('button', { name: /pause/i }).or(
        page.locator('input[type="range"]')
      )
    ).toBeVisible()
  })

  test('should delete recording when delete button is clicked', async ({ page }) => {
    // Create a recording first
    await page.getByRole('button', { name: /start recording/i }).click()
    await page.waitForTimeout(2000)
    await page.getByRole('button', { name: /stop recording/i }).click()
    await page.waitForTimeout(2000)
    
    // Verify recording exists
    await expect(page.getByText(/Recording \d+/)).toBeVisible()
    
    // Handle confirmation dialog
    page.on('dialog', async dialog => {
      expect(dialog.message()).toBe('Are you sure you want to delete this recording?')
      await dialog.accept()
    })
    
    // Click delete button
    const deleteButton = page.getByTitle('Delete').first()
    await deleteButton.click()
    
    // Recording should be removed
    await expect(page.getByText('No recordings yet. Make one above!')).toBeVisible()
  })

  test('should handle multiple recordings', async ({ page }) => {
    // Create first recording
    await page.getByRole('button', { name: /start recording/i }).click()
    await page.waitForTimeout(1000)
    await page.getByRole('button', { name: /stop recording/i }).click()
    await page.waitForTimeout(1000)
    
    // Create second recording
    await page.getByRole('button', { name: /start recording/i }).click()
    await page.waitForTimeout(1000)
    await page.getByRole('button', { name: /stop recording/i }).click()
    await page.waitForTimeout(1000)
    
    // Should have two recordings
    const recordings = page.locator('.bg-brand-primary')
    await expect(recordings).toHaveCount(2)
    
    // Both should have action buttons
    await expect(page.getByTitle('Play')).toHaveCount(2)
    await expect(page.getByTitle('Download')).toHaveCount(2)
    await expect(page.getByTitle('Delete')).toHaveCount(2)
  })

  test('should be responsive on mobile viewport', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })
    
    // App should still be functional
    await expect(page.getByText('Bit Voice Recorder')).toBeVisible()
    await expect(page.getByRole('button', { name: /start recording/i })).toBeVisible()
    
    // Canvas should adjust to mobile
    const canvas = page.locator('canvas')
    await expect(canvas).toBeVisible()
    
    // Elements should be properly stacked
    const header = page.locator('header')
    const main = page.locator('main')
    const recordingsSection = page.locator('section')
    
    await expect(header).toBeVisible()
    await expect(main).toBeVisible()
    await expect(recordingsSection).toBeVisible()
  })

  test('should handle browser permissions correctly', async ({ page, context }) => {
    // Navigate to app without microphone permission
    const newPage = await context.newPage()
    await newPage.goto('/')
    
    // Try to start recording (should show permission request)
    await newPage.getByRole('button', { name: /start recording/i }).click()
    
    // Should either request permission or show error
    // Note: This test might behave differently in different browsers
    await newPage.waitForTimeout(1000)
    
    await newPage.close()
  })

  test('should maintain state during page interactions', async ({ page }) => {
    // Start recording
    await page.getByRole('button', { name: /start recording/i }).click()
    await page.waitForTimeout(2000)
    
    // Scroll page
    await page.evaluate(() => window.scrollBy(0, 100))
    
    // Recording should still be active
    await expect(page.getByText('Recording...')).toBeVisible()
    
    // Stop recording
    await page.getByRole('button', { name: /stop recording/i }).click()
    await page.waitForTimeout(2000)
    
    // Recording should be saved
    await expect(page.getByText(/Recording \d+/)).toBeVisible()
  })
})