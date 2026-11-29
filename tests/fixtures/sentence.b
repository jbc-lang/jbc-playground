* Print each command-line argument in brackets. SENTENCE(0) is left out,
* as it names the program: 'program' in the browser, a path natively.
i = 1
LOOP
  argument = SENTENCE(i)
WHILE argument NE ''
  CRT i : ': [' : argument : ']'
  i++
REPEAT
CRT i - 1 : ' arguments'
