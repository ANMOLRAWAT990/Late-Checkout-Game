# Late Checkout: story review log

Newest entry on top. Finding numbers (SR-1, SR-2...) never change.

## Fixes: 27 Dec 2026 (pull request 3)

SR-1 to SR-12 from Review 1 are all **fixed**. The sections below keep the original findings, so anything marked "Open" there is closed.
- SR-1 counts to 10 on Nightmare. SR-2 the memory is now stamped 3:25 AM. SR-3 the jeep is filled at 1:50 AM on 17 Aug. SR-4 the paper says five.
- SR-5 ending cards use general wording. SR-6 new line: "he had rooms for everybody. So he kept every room." SR-7 the recap no longer spoils Chapter 5.
- SR-8 a plate on the wheelchair explains it. SR-9 the notebook says whose faces those are, and Suryansh texts about them.
- SR-10 every owner has their own suitcase design. SR-11 if you miss Ma's call you ring her back, so the promise is always made. SR-12 small slips fixed.
- Still needs a playtest by a person: SR-7 and SR-1, as listed under "Needs a playtest".

## Review 1: 27 Dec 2026

- Reviewed: `claude/project-thread-pph79e` @ `3704a01` (pull request 1, not merged)
- Live site: `main` @ `51c9fb1`. It is much older. These findings are about the test version.
- Method: reading the code plus an automatic check. Nobody played it.
- First review, so there is nothing to compare against.

**Verdict:** The story holds together from the opening to all four endings, and every puzzle has its clues in the game. One serious plot hole (the Porter takes someone before he has been invented), one wrong counter on Nightmare, and several smaller clashes.

### Open: broken
- **SR-1** Nightmare long corridor needs 10 in a row but the goal says "of 8", so it can read "9 of 8". `chapters2.js:229`. Fix: show the real number.

### Open: disconnected
- **SR-2** Tara invents the red-coat porter in the 4:05 AM memory (`story.js:234`), but he takes Aaditya at 3:40 in his tape. Aaditya's page says that at 3:15 the man had no name yet. Fix: move the memory to 3:25 AM.
- **SR-3** Harish fills his jeep at 11:50 PM on 16 Aug (`prologue.js:77`), but his jeep file says he left the depot at 1:20 AM (`chapters2.js:208`). Fix: pump entry becomes "17 Aug 1995, 1:50 AM".
- **SR-4** The newspaper says "Six did not die instantly" (`endings.js:35`). The Colonel did die when the hill hit. Fix: "Five".
- **SR-5** With 3 of 4 evidence, the ending cards still list items you may not have found (`story.js:319`, `endings.js:34`). Fix: general wording.
- **SR-6** Tara says "I kept adding rooms" (`lines2.js:5`, also the text message in `chapters2.js:96`), but the upper floor was real and pulled down in 1984. Fix: change the line and remake its voice file.
- **SR-7** Continue at the start of Chapter 5 shows a recap that already tells you the clock stopped, the floor is back and Suryansh calls (`story.js:92`). You have not seen those yet. Needs a playtest.

### Open: polish
- **SR-8** The wheelchair turns round once and is never explained.
- **SR-9** The hanged, legless and mud figures that jump out are never explained (`game.js`, `ghosts`). The mud one can be read as the Colonel.
- **SR-10** Each person has one suitcase design, but the stray case with your name tag (`world.js:155`) and Anmol's case (`story.js:310`, `endings.js:27`) use other people's.
- **SR-11** The "you said you would ring in the morning" lines rely on a promise you only hear if you answer an optional call on the hill. If you miss it you only get a short text.
- **SR-12** Small: the Staff Only card says 5:08 after the clock reads 5:09. The notebook says Tara never texts, but missed calls arrive as texts from her. Three lines are never used (eb3, ec3, ec4).

### Needs a playtest
- SR-7: open the test version with `?dev=1`, jump to Chapter 5, quit before climbing, press Continue, read the recap.
- SR-1: start on Nightmare, reach Chapter 10, count past 8.
- Voices, the phone on a real mobile, and timing of scenes were not checked.

### Checked and fine
Puzzle answers match their clues. Calendar and prologue times agree (apart from SR-3). The "keep left" tape clue matches the sign. The six names on the memorial board match. All four endings can be reached and each shows what happens to the Porter. Every line has a voice file.

## Story summary (to compare next time)
- **Prologue:** 1995, Tara's call rings unanswered. 1998, you take her map and tape, lie to Ma, drive up, stop at the petrol pump, play side one.
- **Ch 1 Night Duty:** you take over the front desk at midnight.
- **Ch 2 Colonel and Teacher:** 101 (2:17) and 102 (3:40).
- **Ch 3 Two in 103:** the two students, and Tara inventing the porter.
- **Ch 4 Salesman:** 104, Sohamm, 5:08.
- **Ch 5 Stairs:** the floor pulled down in 1984 is back. Suryansh and Rohan.
- **Ch 6 Bride (1983), Ch 7 Photographer (1979), Ch 8 Cellar (1962):** older guests, and where the creature started.
- **Ch 9 Hill:** August 1995. Harish and the suitcases.
- **Ch 10 Long Corridor:** how he keeps people.
- **Ch 11 Staff Only:** Tara's room.
- **Last page:** Vacancy (your own name), Paid in Full (Anmol), Checkout Time (nobody, 3 or 4 evidence), Thin File (nobody, 0 to 2).

## Ready-to-paste fix prompt
```
Work on branch claude/project-thread-pph79e of ANMOLRAWAT990/Late-Checkout-Game. Do not touch main. Change only what is listed. After each step tell me what you changed.
1. chapters2.js, long corridor: the objective hardcodes "Eight" and "of 8". Use the same required number that loops() gets (10 on Nightmare, 8 otherwise).
2. story.js: change the memory stamp '17 AUG 1995, 4:05 AM' to '17 AUG 1995, 3:25 AM'. Check no other text depends on 4:05.
3. prologue.js, pump account book: change "16 Aug 1995, 11:50 PM" to "17 Aug 1995, 1:50 AM".
4. endings.js newspaper card: change "Six did not die instantly" to "Five did not die instantly".
5. story.js and endings.js ending cards: do not name specific evidence items. Say the constable reads everything you brought.
6. Change line A6 in lines2.js and the matching text in chapters2.js to "I told them he had rooms for everybody. So he held on to every one. I am sorry." Remake the A6 voice file in the same voice.
7. story.js recap: only show the stopped clock, the returned floor and Suryansh's call once the player has seen them.
8. world.js, story.js, endings.js: suitcase designs are Tara W.caseMat[0], Suryansh [1], Rohan [2], the player [3]. Fix the stray case with the player's name tag, and Anmol's case (he needs one that is not Tara's or Suryansh's).
Then run npm run build and confirm it passes.
```
