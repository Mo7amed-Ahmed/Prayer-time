

export default function prayer({name,time}) {
  return (
    <div className="prayer">
      <p className="nprayer"> {name} </p>
      <p className="dprayer"> {time}</p>
    </div>
  )
}

