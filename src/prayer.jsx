

export default function prayer({name, time, isNext, isCurrent}) {
  return (
    <div className={`prayer ${isNext ? 'next-prayer' : ''}`}>
      <p className="nprayer"> {name} </p>
      <p className="dprayer"> {time}</p>
    </div>
  )
}

