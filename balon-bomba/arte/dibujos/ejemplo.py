# Dibujos propios de un modelo. Copia este archivo a dibujos/TU_MODELO.py junto a tu guion.
# k.x k.y k.z posición en metros · k.lx x dentro de la parte · k.parte número de parte · k.es('rojo','ama') máscara por material
# k.pin(mascara, color lineal) pinta y se gasta sola · k.letra(texto, mascara, U, V) rótulo con U,V de 0 a 1 · k.franja(coordenada, paso)
# También se puede cambiar k.c, k.met, k.rug, k.des (desgaste), k.ox (óxido), k.su (suciedad), k.alt (relieve) y k.suelo (altura del suelo)
def dibuja(k):
    np=k.np; negro=[.02,.02,.022]; crema=[.74,.70,.62]
    k.pin(k.es('ama')*(np.abs(k.z)<.1)*k.franja(k.lx+k.y,.3),negro)                       # franjas de aviso
    for s in(1,-1):                                                                        # un rótulo que se lee bien a cada lado
        U=(k.z+.6)/1.2 if s<0 else 1-(k.z+.6)/1.2
        k.pin(k.letra('07',k.es('rojo')*(np.sign(k.lx)==s),U,(1.6-k.y)/.5),crema)
