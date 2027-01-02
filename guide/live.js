// Runs the previews that need a script, with the code an app would use.
import 'cally'
import { countdown } from '../src/motion.js'

for (const el of document.querySelectorAll('.preview [role=timer]')) {
  const run = async () => { if (await countdown(el, Date.now() + 65000)) setTimeout(run, 2000) }
  run()
}
for (const d of document.querySelectorAll('#calendar .dropdown')) d.open = true
