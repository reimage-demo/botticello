// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";

afterEach(() => vi.unstubAllGlobals());

it("opens a modal menu, restores focus on dismissal, and keeps native link actions", async () => {
  document.body.innerHTML = `<header><div class="nav wrap">
    <a class="brand-link" href="index.html">Botticello</a>
    <button class="menu">Menu</button>
    <nav class="navlinks"><a href="#services">Services</a></nav>
    <a class="btn" href="appointments.html">Book an appointment</a>
  </div></header><main id="services">Services</main>`;
  const media = new EventTarget() as EventTarget & { matches: boolean };
  media.matches = true;
  vi.stubGlobal("matchMedia", () => media);
  vi.stubGlobal("ResizeObserver", class { observe() {} });
  vi.stubGlobal("scrollTo", vi.fn());
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; };

  await import("../assets/site-menu.js");
  const trigger = document.querySelector<HTMLButtonElement>(".mn-trigger")!;
  const dialog = document.querySelector<HTMLDialogElement>("#mobile-site-menu")!;
  trigger.click();
  expect(dialog.open).toBe(true);
  expect(trigger.getAttribute("aria-expanded")).toBe("true");
  expect(document.activeElement).toBe(dialog.querySelector(".mn-close"));
  dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
  expect(dialog.open).toBe(false);
  expect(document.activeElement).toBe(trigger);

  const navigate = vi.fn((event: Event) => event.preventDefault());
  document.querySelector(".navlinks a")!.addEventListener("click", navigate);
  trigger.click();
  dialog.querySelector<HTMLAnchorElement>(".mn-link")!.click();
  expect(navigate).toHaveBeenCalledOnce();
  expect(trigger.getAttribute("aria-expanded")).toBe("false");
  trigger.click();
  media.matches = false;
  media.dispatchEvent(new Event("change"));
  expect(dialog.open).toBe(false);
});
