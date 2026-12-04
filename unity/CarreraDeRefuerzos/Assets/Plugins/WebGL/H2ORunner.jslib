mergeInto(LibraryManager.library, {
  H2ORunnerDraw: function (json) {
    if (window.h2oRunnerDraw) window.h2oRunnerDraw(UTF8ToString(json));
  }
});
