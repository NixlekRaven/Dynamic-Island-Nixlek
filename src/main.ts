import "./style.css";
import { renderApp } from "./app";

const root = document.querySelector<HTMLDivElement>("#app");
if (!root) throw new Error("Application root was not found.");
renderApp(root);