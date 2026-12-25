import "./style.css";
import { renderApp } from "./app";
import { renderOverlay } from "./overlay";

const root = document.querySelector<HTMLDivElement>("#app");
if (!root) throw new Error("Application root was not found.");
if (new URLSearchParams(window.location.search).get("window") === "overlay") renderOverlay(root);
else renderApp(root);
