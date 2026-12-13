# Drive kinematics

Belt advance is tooth count times pitch; screw advance is lead per revolution (not thread pitch unless single-start). Divide by motor-to-output revolution ratio for motor advance. Steps/mm = full steps times microsteps divided by motor advance. Travel steps are rounded; pulse frequency and RPM are theoretical steady-state values. Example input defaults are illustrative, not identified salvage parts. Microstep resolution is not positioning accuracy. No acceleration, torque, backlash, driver timing or safe motion validation.
