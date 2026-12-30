import { INVITATION } from "./invitation";
import LetterInvitation from "./LetterInvitation";

const { couple } = INVITATION;

export const metadata = { title: `${couple.first} & ${couple.second} | Wedding Invitation` };

export default function Page() {
  return <LetterInvitation />;
}
