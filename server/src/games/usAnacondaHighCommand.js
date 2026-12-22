// Anaconda: The Union High Command (Unit 7). Solo, 4 years x 3 decisions = 12
// graded actions. The answer key lives only here, on the server.
import { createStepGame } from './_stepGame.js';

// [label, verdict, effects, feedback]
const step = (prompt, choices) => ({
  kind: 'decision', prompt,
  choices: choices.map(([label, verdict, effects, feedback]) => ({ label, verdict, effects, feedback })),
});

const PHASES = [
  {
    title: 'The Snake Is Born', date: '1861', image: 'c1.webp',
    event: 'Fort Sumter has fallen. It was shelled for 34 hours, and no one was killed by the shelling. Old General Winfield Scott makes a plan to surround the South. The newspapers draw it as a snake and laugh at it.',
    steps: [
      step('What is your grand strategy?', [
        ['Use Scott’s plan: blockade the coast, aim for the Mississippi, and squeeze.', 'right', { grip: 15, patience: -10 }, 'People call it the Anaconda Plan to make fun of it. Snakes are patient.'],
        ['March the brand-new volunteers straight at Richmond right away and try to end the whole war in one big fight.', 'wrong', { armies: -15, patience: -5 }, 'That was Bull Run. Rebel troops arrived by train, Stonewall Jackson held firm, and our army ran home.'],
        ['Do a little of both.', 'partial', { grip: 5 }, 'Half a squeeze and half a punch wins neither one.'],
      ]),
      step('After the loss at Bull Run, the newspapers demand a new attack. What do you do?', [
        ['Train a real army first, with drill and supplies.', 'right', { armies: 15 }, 'The first volunteers signed up for only 90 days. Trained soldiers win wars.'],
        ['Attack again right away with the same soldiers, before the newspapers can print any more bad stories.', 'wrong', { armies: -10 }, 'Untrained troops get the same result. Honor does not load rifles.'],
        ['Skip the army and put everything into ships.', 'partial', { grip: 5, armies: -5 }, 'Ships can choke off trade. They cannot hold land.'],
      ]),
      step('How will you run the blockade?', [
        ['Turn every ship you can into a warship, and take bases along the coast.', 'right', { grip: 10 }, 'The South has few factories and almost no navy. Use that edge.'],
        ['Guard only the three biggest ports.', 'partial', { grip: 5 }, 'Smugglers love the ports you skip.'],
        ['Buy as much Southern cotton as you can, to keep the planters friendly and talk them into coming back.', 'wrong', { patience: -10 }, 'Cotton money buys rebel rifles. Cut off their trade instead.'],
      ]),
    ],
  },
  {
    title: 'Rivers and a Terrible Day', date: '1862', image: 'c2.webp',
    event: 'Out west, a quiet general named Ulysses S. Grant sees rivers as roads into the South. In the east, General Robert E. Lee marches north.',
    steps: [
      step('Grant wants to push down the rivers. What do you say?', [
        ['Back him. Send gunboats up the Tennessee and Cumberland Rivers.', 'right', { grip: 10, armies: 5 }, 'Fort Donelson falls. More than 12,000 Confederates surrender after Grant demands “unconditional and immediate surrender.”'],
        ['Call Grant and all of his river troops back east, where they can help guard the city of Washington.', 'wrong', { grip: -10 }, 'The river doors into the South swing shut.'],
        ['Hold him in camp until every wagon is ready.', 'partial', { armies: 5, grip: -5 }, 'Waiting wastes the chance. Soon the Battle of Shiloh ends any hope of a short war.'],
      ]),
      step('A soldier finds Lee’s secret marching orders wrapped around three cigars. What now?', [
        ['Move fast and force Lee to fight near Sharpsburg.', 'right', { grip: 10, armies: -10, patience: 10 }, 'This is Antietam, the bloodiest single day in American history, with about 23,000 killed, wounded, or missing. Lee has to go back south.'],
        ['It must be a trick. Burn it.', 'wrong', { patience: -10 }, 'The orders were real. A chance like that almost never comes.'],
        ['Wait until you are sure, then follow slowly.', 'partial', { grip: 5 }, 'Going slowly is how Lee gets away.'],
      ]),
      step('After Antietam, should the President announce emancipation now?', [
        ['Yes. Announce it now, after a win.', 'right', { patience: 10, grip: 10 }, 'On January 1, 1863, enslaved people in rebel states are declared free. It makes clear the war is about ending slavery. It also opens the army to Black soldiers, and Europe is far less likely to help the South.'],
        ['Wait for a bigger victory.', 'partial', { patience: -5 }, 'Lincoln decided Antietam was enough. Waiting gives Europe time to side with the South.'],
        ['Never. Fight only to save the Union.', 'wrong', { patience: -15 }, 'Slavery was already the root of the war. The Proclamation says so out loud.'],
      ]),
    ],
  },
  {
    title: 'The Twin Blows', date: '1863', image: 'c3.webp',
    event: 'The city of Vicksburg sits on cliffs above the Mississippi River. It is the South’s last great stronghold on the river. At the same time, Lee is marching into Pennsylvania.',
    steps: [
      step('Vicksburg will not fall to a quick attack. Grant wants a siege. Do you agree?', [
        ['Yes. Surround the city and wait.', 'right', { grip: 15 }, 'After 47 days, with people living in caves, Vicksburg gives up on July 4. Days later the Union controls the whole river, and the Confederacy is cut in two.'],
        ['Keep attacking the cliffs head on.', 'partial', { armies: -10, grip: 5 }, 'Grant tried that. It cost many lives and opened no gates.'],
        ['Give up on Vicksburg and send every western soldier east to chase Lee.', 'wrong', { grip: -10 }, 'The snake loosens. Food and supplies keep crossing the river to the South.'],
      ]),
      step('Your army meets Lee at Gettysburg. What is your order?', [
        ['Take the high ground, dig in, and let Lee attack.', 'right', { armies: 10, patience: 10 }, 'On the third day, about 12,500 Confederates charge across open fields. It is called Pickett’s Charge, and it fails. Lee never again leads a big invasion of the North.'],
        ['Charge Lee’s army as soon as you see it.', 'wrong', { armies: -15 }, 'Charging a ready army across open ground is how Lee lost.'],
        ['Fall back to the forts around Washington.', 'partial', { patience: -10 }, 'You stay safe, but Lee takes what he wants from Pennsylvania.'],
      ]),
      step('You won both battles, but the lists of dead and wounded are very long. What do you do?', [
        ['Stay the course and explain the goal to the people.', 'right', { patience: 10 }, 'In November, Lincoln gives the Gettysburg Address. In a very short speech, he calls for “a new birth of freedom.”'],
        ['Start peace talks with the Confederate leaders.', 'wrong', { patience: -10, grip: -10 }, 'Stopping now would leave the country split and slavery still standing.'],
        ['Replace your generals again.', 'partial', { armies: -5 }, 'You need the general who is already winning in the West, not a new set.'],
      ]),
    ],
  },
  {
    title: 'The Squeeze and the Parlor', date: '1864–1865', image: 'c4.webp',
    event: 'It is an election year, and people are tired of war. Grant and Sherman can end it if the whole snake squeezes at once.',
    steps: [
      step('Who should lead all the Union armies?', [
        ['Put Grant in charge and have every army advance at once.', 'right', { grip: 10, armies: 5 }, 'Now the South cannot rush troops from one fight to the next. The North’s larger population makes a big difference.'],
        ['Keep moving one army at a time.', 'wrong', { grip: -10 }, 'One fight at a time is how the South has lasted three years.'],
        ['Stop fighting and let the blockade win by itself.', 'partial', { patience: -10 }, 'The squeeze works, but too slowly for the election. A new president might make peace without saving the Union.'],
      ]),
      step('General Sherman is near Atlanta, a key railroad city. What are his orders?', [
        ['Take Atlanta, then march to the sea.', 'right', { grip: 15, patience: 15 }, 'Atlanta falls, and Lincoln wins the election. Sherman’s army wrecks railroads and farms on the way. Georgia families, free and enslaved, face great hardship.'],
        ['Keep Sherman in Tennessee on guard duty.', 'wrong', { patience: -10 }, 'Guarding railroads wins neither the election nor the war.'],
        ['Send his army by sea to Virginia.', 'partial', { armies: 5, grip: -5 }, 'You add soldiers in one place, but the South keeps its farms and railroads in Georgia.'],
      ]),
      step('April 1865: Richmond has fallen, and Grant has Lee trapped. What do you do?', [
        ['Block Lee’s escape, then offer generous terms.', 'right', { grip: 10, patience: 10 }, 'Lee surrenders on April 9 in Wilmer McLean’s parlor at Appomattox. His soldiers may go home and keep their horses. Grant’s aide Ely Parker, a Seneca, writes out the final copy of the terms. He tells Lee, “We are all Americans.”'],
        ['Arrest every rebel soldier and march them all to prison camps.', 'wrong', { patience: -10 }, 'Lincoln had asked for “malice toward none.” Revenge would keep the country split.'],
        ['Let Lee slip south to keep fighting.', 'wrong', { grip: -15 }, 'Four years of squeezing would be lost in one afternoon.'],
      ]),
    ],
  },
];

const meterScore = (m) => (m.grip || 0) + (m.armies || 0) + (m.patience || 0);

export default createStepGame({
  id: 'us-anaconda-high-command',
  title: 'Anaconda: The Union High Command',
  sides: ['union'],
  soloOnly: true,
  startMeters: () => ({ grip: 20, armies: 50, patience: 50 }),
  phasesFor: () => PHASES,
  meta: {
    briefing: {
      title: 'Washington, 1861',
      text: 'You advise President Lincoln and run the Union war effort. You will make 12 decisions from 1861 to 1865. Your goal is to use the North’s strategy to bring the country back together.',
    },
    chapters: PHASES.map((p) => ({ title: p.title, date: p.date, steps: p.steps.length })),
  },
  teacherNotes: {
    framing: 'Students make strategy choices from the Union side. Casualty numbers are stated plainly and are never scored as points. Feedback names slavery as the root of the war.',
    prompts: [
      'Why did people make fun of the Anaconda Plan, and why did it work?',
      'How did the Emancipation Proclamation change what the war was about?',
      'Sherman’s march helped end the war. What did it cost the people of Georgia?',
    ],
  },
  scoreMeters: meterScore,
  endingFor: (score, accuracy) => (accuracy >= 80
    ? { key: 'held', title: 'The Coils Held', text: 'The snake squeezed, the river fell, and the Union came back together.' }
    : accuracy >= 50
      ? { key: 'dearly', title: 'A Union Preserved, at a High Cost', text: 'The Union survives, but the war dragged on and cost more than it had to.' }
      : { key: 'loose', title: 'The Snake Let Go', text: 'The squeeze came apart. A war run this way might have split the country for good.' }),
  debriefFor: () => ({
    points: [
      'Scott’s plan was mocked, but the blockade and control of the Mississippi helped win the war.',
      'The war became a war to end slavery. The Emancipation Proclamation made that goal official.',
      'More than 600,000 soldiers died. Every choice had a human cost.',
    ],
  }),
});
