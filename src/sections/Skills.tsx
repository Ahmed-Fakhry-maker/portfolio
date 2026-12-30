import { skills } from '../content/skills.ts'
import './skills.css'

/** The roles are written out because Safari forgets them when a table is laid out as a grid. */
export function Skills() {
  return (
    <section className="skills wrap grid" id="skills">
      <div className="skills-heading">
        <h2 id="skills-title">Skills</h2>
        <p id="skills-description">
          A practical stack shaped by the products I build, from enterprise reporting to
          multilingual web apps and Windows software.
        </p>
      </div>
      <table role="table" aria-labelledby="skills-title" aria-describedby="skills-description">
        <caption className="hidden">Skills grouped by area, tools, and projects</caption>
        <thead role="rowgroup" className="hidden">
          <tr role="row">
            <th role="columnheader">Area</th>
            <th role="columnheader">Tools</th>
            <th role="columnheader">Used in</th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          {skills.map(({ area, tools, usedIn }) => (
            <tr role="row" key={area}>
              <th role="rowheader">{area}</th>
              <td role="cell">{tools}</td>
              <td role="cell">{usedIn}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
