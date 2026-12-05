(() => {
  const filterButtons = document.querySelectorAll("[data-app-filter]");
  const cards = Array.from(document.querySelectorAll("[data-app-category]"));
  const videoDialog = document.querySelector("#app-video-dialog");
  const video = videoDialog?.querySelector("video");
  const videoTitle = videoDialog?.querySelector("#app-video-title");
  const videoDownload = videoDialog?.querySelector("[data-video-download]");
  const videoClose = videoDialog?.querySelector("[data-video-close]");
  let returnFocus = null;

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.appFilter;
      filterButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      cards.forEach((card) => {
        card.hidden = filter !== "all" && card.dataset.appCategory !== filter;
      });
    });
  });

  const closeVideo = () => {
    if (!videoDialog?.open) return;
    video?.pause();
    if (video) {
      video.removeAttribute("src");
      video.load();
    }
    videoDialog.close();
    if (returnFocus instanceof HTMLElement) returnFocus.focus();
  };

  document.querySelectorAll("[data-video]").forEach((button) => {
    button.addEventListener("click", () => {
      if (!videoDialog || !video || !videoTitle || !videoDownload) return;
      returnFocus = button;
      video.src = button.dataset.video;
      videoTitle.textContent = button.dataset.title || "应用动态演示";
      videoDownload.href = button.dataset.video;
      videoDialog.showModal();
      video.play().catch(() => {});
    });
  });

  videoClose?.addEventListener("click", closeVideo);
  videoDialog?.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeVideo();
  });
  videoDialog?.addEventListener("click", (event) => {
    if (event.target === videoDialog) closeVideo();
  });
})();
