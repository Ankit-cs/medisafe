import React from 'react';
const classes={'Upcoming':'upcoming','Due Now':'due','Missed':'missed','Taken':'taken'};
export default function StatusBadge({status}) {
  return <span className={'status '+classes[status]}><i aria-hidden="true"/>{status}</span>;
}
