import './PirateShip.css'

export default function PirateShip({ className, style }) {
  return (
    <div className={`ship-scale ${className || ''}`} style={style}>
      <div className="ship-drift">
        <div className="ship-bob">
          <div className="ship-inner">
            {/* rigging, behind everything */}
            <div className="rope rope--0"></div>
            <div className="rope rope--1"></div>
            <div className="rope rope--2"></div>
            <div className="rope rope--3"></div>
            <div className="rope rope--4"></div>

            {/* masts */}
            <div className="mast mast--fore">
              <div className="pennant"></div>
              <div className="yard yard--top"></div><div className="sail sail--top"></div>
              <div className="yard yard--low"></div>
              <div className="sail sail--low sail--striped"><div className="sheen"></div></div>
            </div>

            <div className="mast mast--main">
              <div className="flag">
                <div className="bones"></div>
                <div className="skull"></div>
              </div>
              <div className="nest"></div>
              <div className="yard yard--top"></div><div className="sail sail--top sail--banded"></div>
              <div className="yard yard--low"></div>
              <div className="sail sail--low sail--emblem">
                <div className="emblem-burst"></div>
                <div className="emblem-bones"></div>
                <div className="emblem-skull"></div>
                <div className="sheen"></div>
              </div>
            </div>

            <div className="mast mast--mizzen">
              <div className="pennant"></div>
              <div className="yard yard--top"></div><div className="sail sail--top sail--banded"></div>
            </div>

            <div className="jib"></div>
            <div className="bowsprit"></div>

            {/* THE hull: one polygon, decorations clipped inside it */}
            <div className="hull">
              <div className="hull-belly"></div>
              <div className="frieze"></div>
              <div className="stripe stripe--gold"></div>
              <div className="stripe stripe--cream"></div>
              <div className="hull-shade"></div>
              <div className="castle-seam"></div>
              <div className="ports"><b></b><b></b><b></b><b></b><b></b><b></b></div>
              <div className="medallion"></div>
              <div className="gallery-frame"></div>
              <div className="stern-glass stern-glass--upper"><b></b><b></b><b></b><b></b></div>
              <div className="stern-glass stern-glass--lower"><b></b><b></b><b></b><b></b></div>
            </div>

            {/* deck details */}
            <div className="deck-cabin"></div>
            <div className="rail rail--main"></div>
            <div className="figurehead"></div>
            <div className="lantern"></div>

            {/* gold sparks */}
            <div className="spark spark--lantern"></div>
            <div className="spark spark--prow"></div>
            <div className="spark spark--mast"></div>
          </div>
        </div>
      </div>
    </div>
  )
}
