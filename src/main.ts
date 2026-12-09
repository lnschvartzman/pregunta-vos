import { mount } from "svelte";
import "./estilos/tokens.css";
import "./estilos/global.css";
import App from "./App.svelte";

mount(App, { target: document.getElementById("app")! });
