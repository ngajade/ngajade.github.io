// The original runtime calls the demo's analytics hook. Keep this embed local.
window.ga = () => {};
// Embedded effects fail silently on devices without the original GL extensions.
window.alert = () => {};
