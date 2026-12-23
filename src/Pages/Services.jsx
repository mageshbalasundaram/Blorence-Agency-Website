import { Link, useLocation } from "react-router-dom";
import ServiceContent from "../Components/service/ServiceContent.js";
import "../Components/service/digital-services.css";

export default function Services() {
  const { pathname } = useLocation();
  return <ServiceContent path={pathname.toLowerCase().replace(/\/+$/, "")} LinkComponent={Link} />;
}
