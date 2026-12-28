import type { Metadata } from "next";
export const metadata: Metadata = { title: "How it works and privacy" };
export default function About() {
  return (<>
    <h1>How Waywell works</h1>
    <section className="stack"><p>Clinics often put their real rules on paper by the door. You only see them after the journey. Waywell lets you read them at home.</p>
      <p>A visitor photographs the notice. A computer reads it, and the visitor checks each line before sharing it. Afterwards, people tell us if they were seen or sent home.</p></section>
    <section className="stack"><h2>How far to trust a card</h2><p>Every card shows when it was added and how many people have been seen since. Cards made from a photo let you open the original. Cards marked “From the clinic&apos;s website” link to the page they came from, and nobody has checked them at the door yet. Waywell is not run by clinics, and rules can change, so call the clinic if you can.</p></section>
    <section className="stack"><h2>Privacy</h2><p>There are no accounts. We don&apos;t ask for your name or anything about your health. Hidden details such as location are removed from photos on your phone before they are sent.</p>
      <p>To stop abuse, we keep a scrambled code made from your internet address and clear it out after two days, the next time someone uses the site. Photos are sent to an AI service run by Google to be read. Google may keep them to improve its products, so only photograph public notices.</p></section>
  </>);
}
