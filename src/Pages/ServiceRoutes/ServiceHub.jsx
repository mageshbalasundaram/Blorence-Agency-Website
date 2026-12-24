import Services from "../Services.jsx";
import records from "../../content/home-hub.json" with { type: "json" };
export default function ServiceHub(){return <Services records={records}/>;}
