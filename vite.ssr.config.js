import {defineConfig} from "vite";
import react from "@vitejs/plugin-react-swc";
export default defineConfig({plugins:[react()],ssr:{noExternal:["gsap","react-spring","@react-spring/web","@react-spring/core","@react-spring/shared","@react-spring/animated","@react-spring/rafz"]}});
