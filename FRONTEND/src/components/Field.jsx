import React from 'react';
export default function Field({label,name,error,hint,children}) {
  return <div className="field"><label htmlFor={name}>{label}</label>{React.cloneElement(children,{id:name,name,'aria-invalid':Boolean(error),'aria-describedby':error?name+'-error':hint?name+'-hint':undefined})}{error?<span className="field-error" id={name+'-error'}>{error}</span>:hint?<small id={name+'-hint'}>{hint}</small>:null}</div>;
}
