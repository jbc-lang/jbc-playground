* A wobbling "jBC" banner for a terminal of 80 by 24. Set Output to Terminal.
* It runs until the time limit, or until Stop.

EQUATE height TO 24
EQUATE width TO 79

DIM screen(height), mask(height)
FOR i = 0 TO height - 1
  screen(i) = SPACE(width)
  mask(i) = SPACE(width)
NEXT

GOSUB build_mask

time = 0
LOOP
  GOSUB show_screen
  FOR iy = 0 TO height - 1
    y = 2.0 * iy / height - 1.0
    FOR ix = 0 TO width - 1
      x = 2.0 * (ix - width / 2) / width

      z = 0.08 * (SIN((COS(time) + x) * 360) + COS((SIN(time) + y) * 360))
      zdiv = 2 / (1 + z)

      iu = width / 2 + INT(0.6 * x * zdiv * width / 2)
      iv = height / 2 + INT(0.6 * y * zdiv * height / 2)

      ch = ' '
      IF iu GE 0 AND iu LT width AND iv GE 0 AND iv LT height THEN
        ch = mask(iv)[iu + 1, 1]
      END
      screen(iy)[ix + 1, 1] = ch
    NEXT
  NEXT
UNTIL SYSTEM(14) GT 0
  time += 0.5
REPEAT
STOP

show_screen:
  CRT @(-2):
  FOR i = 0 TO height - 2
    CRT screen(i)
  NEXT
  * A line feed after the last row would scroll the first one away.
  CRT screen(height - 1):
  RETURN

build_mask:
  mask(2)  = '                          XXXXXXXXXXXXXX              XXXXXXXXXXXXXXXXXXXXXX'
  mask(3)  = '                          XXXXXXXXXXXXXX              XXXXXXXXXXXXXXXXXXXXXX'
  mask(4)  = '                          XXX        XXX              XXX'
  mask(5)  = '                          XXX        XXX              XXX'
  mask(6)  = '                          XXX        XXX              XXX'
  mask(7)  = '                          XXX        XXX              XXX'
  mask(8)  = '                XXX       XXX        XXX              XXX'
  mask(9)  = '                XXX       XXX        XXX              XXX'
  mask(10) = '                          XXX        XXX              XXX'
  mask(11) = '                          XXXXXXXXXXXXXXXXXXXXX       XXX'
  mask(12) = '                XXX       XXXXXXXXXXXXXXXXXXXXX       XXX'
  mask(13) = '                XXX       XXX               XXX       XXX'
  mask(14) = '                XXX       XXX               XXX       XXX'
  mask(15) = '                XXX       XXX               XXX       XXXXXX'
  mask(16) = '                XXX       XXX               XXX       XXXXXX'
  mask(17) = '             XXXXXX       XXXXXX            XXX       XXXXXX'
  mask(18) = '             XXXXXX       XXXXXX            XXX       XXXXXX'
  mask(19) = '             XXXXXX       XXXXXX            XXX       XXXXXX'
  mask(20) = '             XXXXXX       XXXXXX            XXX       XXXXXX'
  mask(21) = '    XXXXXXXXXXXXXXX       XXXXXXXXXXXXXXXXXXXXX       XXXXXXXXXXXXXXXXXXXXXX'
  mask(22) = '    XXXXXXXXXXXXXXX       XXXXXXXXXXXXXXXXXXXXX       XXXXXXXXXXXXXXXXXXXXXX'
  FOR i = 0 TO height - 1
    mask(i) = FMT(mask(i), 'L#' : width)
  NEXT
  RETURN
