import Link from "next/link";
import {
  Chalkboard,
  HiringDesk,
  LiftShaft,
  PaintShelf,
  Person,
  PillarBox,
  Roof,
  Room,
} from "@/components";
import { PROJECTS } from "@/constants";

const [stellar, tutoring] = PROJECTS;

export default function HomePage() {
  return (
    <div className="street">
      <Roof />

      <div className="building">
        <div className="rooms">
          <Room id="hiring" name="Stellar Recruitment" floor={stellar.door}>
            <div className="room-text">
              <h2 id="hiring-title">{stellar.title}</h2>
              <div>
                <p>
                  A full recruitment system, built from scratch: one side for
                  admins, one for recruiters, and every candidate accounted for
                  in between.
                </p>
                <Link href={`/projects/${stellar.slug}`}>
                  See how it was built
                </Link>
              </div>
            </div>
            <HiringDesk />
          </Room>

          <Room id="classroom" name="Tutoring To Success" floor={tutoring.door}>
            <Chalkboard />
            <div className="room-text">
              <h2 id="classroom-title">{tutoring.title}</h2>
              <p>
                A fast, friendly website for a local tutoring agency. It earns
                parents&apos; trust, then makes getting in touch easy.
              </p>
              <Link href={`/projects/${tutoring.slug}`}>
                See how it was built
              </Link>
            </div>
            <div className="pupils" aria-hidden="true">
              <Person look={0} />
              <Person look={4} />
              <Person look={3} />
            </div>
          </Room>

          <Room id="workshop" name="Workshop" floor="2">
            <div className="room-text">
              <h2 id="workshop-title">
                What I work with. Open a tin to repaint the building.
              </h2>
              <Link href="/about">More about me</Link>
            </div>
            <PaintShelf />
          </Room>

          <Room id="lobby" name="Lobby" floor="G">
            <PillarBox />
            <div className="room-text">
              <h2 id="lobby-title">There&apos;s space for your project</h2>
              <p>
                I&apos;m taking on new work. Tell me what you have in mind and
                you&apos;ll hear back within 24 hours.
              </p>
              <Link className="btn btn-ink" href="/contact">
                Post me a message
              </Link>
            </div>
            <div className="front-door" aria-hidden="true">
              <span />
              <span />
            </div>
          </Room>
        </div>
        <LiftShaft />
      </div>
      <div className="pavement" aria-hidden="true" />
    </div>
  );
}
