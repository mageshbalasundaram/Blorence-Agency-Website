import Services from "../Services.jsx";
import records from "../../content/locations.json" with { type: "json" };
export default function Chennai(){return <Services records={records}/>;}
