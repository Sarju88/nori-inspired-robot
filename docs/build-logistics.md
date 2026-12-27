# Build logistics

## Sourcing and design inputs

| Item | Qty | Record before ordering or fabricating |
| --- | ---: | --- |
| LFP packs and matching charger | 2 packs | Pack drawings, mass, voltage range, current limits, BMS and allowed pack configuration, connector location, and removal clearance. |
| Brushless drive assemblies | 2 | Motor and controller pairing, gearing, wheel diameter, axle mount, electrical limits, and braking behavior. |
| Passive casters | 2 | Loaded height, mounting pattern, swivel envelope, and load rating. |
| Actuator and keyed aluminum guide | 1 set | Stroke, retracted length, endpoints, mounting envelope, force and duty-cycle requirements, guide loading, and backlash. |
| Follower arms and wrist cameras | 2 each | SO-101 hardware revision, servo supply rating, camera dimensions and field of view, connector orientation, and cable exit. |
| Nord and Stewart neck | 1 phone, 6 servos | Phone and cradle mass, servo torque and supply, horn and rod geometry, charging and microphone clearance, ring overlap over the cracked corner, and head sweep. |
| Sliding doors and display | 2 door leaves, 1 motor, 1 display | Hosyond B09XKC53NH touchscreen, nominal 165 × 125 × 15 mm. Measure standoffs and HDMI/USB plug clearance, then check rack travel, guide alignment, drive torque, end stops, obstruction response, and media-player compatibility. |
| Compute and audio | 1 computer, audio as selected | Board and carrier size, cooling airflow, power connectors, USB ports, and speaker and amplifier compatibility. |
| Structure, covers, and harness | 1 set | Base bulkhead and mast mounting interfaces, removable access panels, sleeve overlap, flex routing, and fastener access. |

Select the packs, motors, and actuator before releasing fabrication drawings. Their measured envelopes and mass determine the packaging and lift geometry. Record supplier, part number, lead time, price, datasheet revision, and substitutions for each purchased item.

## Assembly order

1. Mock up the base around actual pack and drivetrain envelopes. Verify that both trays can slide clear of the enclosure and the controller bay can be serviced.
2. Prototype the rolling chassis and bench-test both drive channels with the chassis supported. Confirm wheel direction and caster clearance.
3. Mock up the lift separately, then mount it to the chassis bulkhead. Check guide overlap, endpoint behavior, sleeve clearance, and cable-loop travel before enclosing the mast.
4. Mount the chest electronics and display behind the pair of sliding chest doors. Verify cooling and service access, then bench-test the Stewart neck with a dummy phone mass before mounting the Nord.
5. Bench-test and calibrate each follower arm, then install both arms, cameras, and covers. Sweep the joints and grippers through the intended operating envelope at low speed. Check camera framing during the sweep.
6. Measure the assembled mass and balance. Validate static stability and controlled low-speed drive and stop behavior in both lift positions before combining driving and arm motion.

## Acceptance checks

| Check | Evidence to capture |
| --- | --- |
| Packaging and access | Photos or measurements of fitted pack trays, connector access, wheel clearance, panel removal, and chest cooling clearance. |
| Head and chest | Verify both panels hide the screen when closed and reveal it fully when slid apart. Check stops, obstruction detection and access to the worm drive. Sweep the neck and arms with the door in both positions, check cable strain relief at both lift endpoints, and test voice-triggered opening and playback with the chosen media player. |
| Lift travel | Floor-to-head heights at both endpoints, measured sleeve overlap, representative-load movement, limit behavior, and cable clearance throughout travel. |
| Arm covers and cameras | Clearance across planned arm poses, jaw opening and closing, cable slack, and recorded wrist-camera views. |
| Power and control | Selected voltage and current limits, wiring revision, verified drive directions, and documented stop behavior. |
| Stability | Loaded robot mass and balance measurements, test configuration, and results at lowered and raised positions with representative arm poses. |
