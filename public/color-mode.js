// Shows the saved colors from the first display: Angular starts too late for that.
// The key and the modes are those of src/app/color-mode/color-mode.ts.
try {
  const mode = localStorage.getItem('color-mode');
  if (['light', 'dark', 'accessible'].includes(mode)) {
    document.documentElement.setAttribute('data-color-mode', mode);
  }
} catch {
  // Without localStorage, the colors follow the device.
}
