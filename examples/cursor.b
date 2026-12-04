* Cursor positioning with @(column, row): a border drawn cell by cell around
* the screen, then a message typed in the middle. Set Output to Terminal.

width = SYSTEM(2)
height = SYSTEM(3)
right = width - 1
bottom = height - 1

CRT @(-1):

* Clockwise from the top left corner. Columns and rows count from 0.
FOR x = 0 TO right
  y = 0 ; GOSUB draw_cell
NEXT x
FOR y = 1 TO bottom
  x = right ; GOSUB draw_cell
NEXT y
FOR x = right - 1 TO 0 STEP -1
  y = bottom ; GOSUB draw_cell
NEXT x
FOR y = bottom - 1 TO 1 STEP -1
  x = 0 ; GOSUB draw_cell
NEXT y

text = 'jBC moves the cursor with @(column, row)'
x = INT((width - LEN(text)) / 2)
y = INT(height / 2) - 1
FOR i = 1 TO LEN(text)
  CRT @(x + i - 1, y):text[i, 1]:
  MSLEEP 40
NEXT i

* @(-13) starts reverse video and @(-14) ends it.
size = ' ':width:' by ':height:' '
CRT @(INT((width - LEN(size)) / 2), y + 2):@(-13):size:@(-14):

* Leave the cursor under the message, inside the border.
CRT @(x, y + 4):
STOP

draw_cell:
  ch = '-'
  IF x = 0 OR x = right THEN ch = '|'
  IF (x = 0 OR x = right) AND (y = 0 OR y = bottom) THEN ch = '+'
  CRT @(x, y):ch:
  MSLEEP 8
  RETURN
