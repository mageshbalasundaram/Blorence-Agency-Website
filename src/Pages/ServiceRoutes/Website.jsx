import Services from "../Services.jsx";
import records from "../../content/website.json" with { type: "json" };
export default function Website(){return <Services records={records}/>;}
