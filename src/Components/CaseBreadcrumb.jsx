import React from "react";
import {Link} from "react-router-dom";
import {breadcrumbsForPath} from "../seo";
export default function CaseBreadcrumb({path}){
 const crumbs=breadcrumbsForPath(path);
 return <nav aria-label="Breadcrumb" className="case-breadcrumb">{crumbs.map((item,index)=><React.Fragment key={item.path}>{index>0&&<span aria-hidden="true"> / </span>}{index===crumbs.length-1?<span aria-current="page">{item.label}</span>:<Link to={item.path}>{item.label}</Link>}</React.Fragment>)}</nav>
}
