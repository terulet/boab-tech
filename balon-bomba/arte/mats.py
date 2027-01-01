# materiales: c color lineal, m metal, r rugosidad, d desgaste de cantos, o óxido, s suciedad, e luz
MAT=dict(
 rojo=dict(c=(.30,.016,.012),m=0,r=.42,d=1,o=.5,s=.7), rojob=dict(c=(.42,.022,.014),m=0,r=.34,d=.8,o=.35,s=.5), ama=dict(c=(.62,.29,.012),m=0,r=.45,d=1,o=.4,s=.7), negro=dict(c=(.022,.023,.026),m=.1,r=.46,d=.8,o=.2,s=.5),
 acero=dict(c=(.22,.225,.235),m=.85,r=.42,d=.8,o=.55,s=.8), oscuro=dict(c=(.045,.046,.05),m=.7,r=.42,d=.7,o=.28,s=.7), cromo=dict(c=(.55,.55,.56),m=1,r=.2,d=.2,o=.2,s=.4), hueso=dict(c=(.5,.47,.4),m=.75,r=.32,d=.5,o=.35,s=.9),
 goma=dict(c=(.017,.017,.018),m=0,r=.78,d=.3,o=0,s=.7), vidrio=dict(c=(.015,.02,.028),m=0,r=.08,d=0,o=0,s=.25), gola=dict(c=(.16,.008,.006),m=0,r=.5,d=.2,o=.3,s=.8), blanco=dict(c=(.48,.48,.47),m=0,r=.42,d=.8,o=.12,s=.75), blind=dict(c=(.085,.086,.088),m=.6,r=.5,d=1,o=.62,s=.9),
 bronce=dict(c=(.32,.16,.055),m=.9,r=.36,d=.7,o=0,s=.9), saco=dict(c=(.40,.31,.19),m=0,r=.95,d=0,o=0,s=1), madera=dict(c=(.2,.11,.05),m=0,r=.8,d=.6,o=0,s=.8), laton=dict(c=(.42,.23,.075),m=1,r=.3,d=.3,o=0,s=.45),
 luz=dict(c=(1,.12,.02),m=0,r=.3,d=0,o=0,s=0,e=1), luza=dict(c=(1,.5,.08),m=0,r=.3,d=0,o=0,s=0,e=1),
 horm=dict(c=(.30,.29,.27),m=0,r=.85,d=.0,o=0,s=.7), hielo=dict(c=(.30,.52,.62),m=0,r=.14,d=0,o=0,s=.05), chat1=dict(c=(.30,.035,.022),m=0,r=.45,d=1,o=.7,s=.8), chat2=dict(c=(.05,.13,.20),m=0,r=.45,d=1,o=.7,s=.8), chat3=dict(c=(.36,.33,.26),m=0,r=.45,d=1,o=.75,s=.8),
 chat4=dict(c=(.10,.14,.07),m=0,r=.5,d=1,o=.7,s=.8),
 pint=dict(c=(.6,0,.6),m=0,r=.24,d=.5,o=.12,s=.45), luzb=dict(c=(.75,.9,1),m=0,r=.3,d=0,o=0,s=0,e=1), luzc=dict(c=(.05,.75,1),m=0,r=.3,d=0,o=0,s=0,e=1), luzm=dict(c=(1,.06,.7),m=0,r=.3,d=0,o=0,s=0,e=1), roca=dict(c=(.05,.043,.042),m=0,r=.85,d=.2,o=0,s=.5), nieve=dict(c=(.7,.8,.9),m=0,r=.55,d=.0,o=0,s=.15))

assert len(MAT)<=32
