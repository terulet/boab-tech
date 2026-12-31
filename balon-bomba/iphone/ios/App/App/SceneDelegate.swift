import UIKit
import Capacitor
import WebKit

// Pantalla del juego: sin barra de estado y sin que un gesto en el borde te saque a media partida
class JuegoViewController: CAPBridgeViewController, WKScriptMessageHandler {
    private let golpes: [UIImpactFeedbackGenerator] = [.init(style: .light), .init(style: .medium), .init(style: .heavy)]
    private var reto = ""

    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }

    // Vibración: el juego manda 0 (suave), 1 (media) o 2 (fuerte)
    override func capacitorDidLoad() {
        guard let control = webView?.configuration.userContentController else { return }
        control.add(self, name: "golpe")
        control.add(self, name: "copia")
        control.add(self, name: "juego")
        golpes.forEach { $0.prepare() }
        // Si iOS ha vaciado el almacén de la web o el guardado está cortado, se recupera la copia guardada en la app antes de que arranque el juego.
        // Cada guardado lleva un número que sube (nv): si la copia de la app es más nueva que la de la web, gana la de la app.
        // Si el jugador acaba de elegir «Empezar de cero» (marca 'cero'), no se restaura nada
        if let copia = UserDefaults.standard.string(forKey: "partida"), !copia.isEmpty,
           let datos = try? JSONSerialization.data(withJSONObject: [copia]), let texto = String(data: datos, encoding: .utf8) {
            let guion = "try{if(!sessionStorage.getItem('cero')){var a=localStorage.getItem('balonbomba'),c=\(texto)[0],m=!a;if(a){try{m=(JSON.parse(c).nv||0)>(JSON.parse(a).nv||0)}catch(e){m=true;localStorage.setItem('balonbomba_copia',a)}}if(m)localStorage.setItem('balonbomba',c)}}catch(e){}"
            control.addUserScript(WKUserScript(source: guion, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
    }

    // Una llamada, el centro de control o un aviso a pantalla completa paran la partida
    func para() {
        webView?.evaluateJavaScript("window.__g&&window.__g.pausa()", completionHandler: nil)
    }

    // Un enlace balonbomba://BB2.xxxx abre el reto: el juego ya entiende el código si llega detrás de la almohadilla.
    // Solo pasan letras, números, punto, guion y guion bajo, para que nadie cuele otra cosa desde un enlace
    func abre(_ url: URL) {
        let texto = url.absoluteString
        guard let r = texto.range(of: "BB[12]\\.[A-Za-z0-9._-]{12,900}", options: .regularExpression) else { return }
        reto = String(texto[r]); prueba(20)
    }

    // Si la app acaba de arrancar, espera a que el juego esté cargado
    private func prueba(_ quedan: Int) {
        guard !reto.isEmpty, quedan > 0 else { return }
        webView?.evaluateJavaScript("!!(window.__g&&window.__g.listo)") { [weak self] v, _ in
            guard let yo = self else { return }
            if (v as? Bool) == true {
                yo.webView?.evaluateJavaScript("location.hash='\(yo.reto)'", completionHandler: nil); yo.reto = ""
            } else {
                DispatchQueue.main.asyncAfter(deadline: .now() + 1) { yo.prueba(quedan - 1) }
            }
        }
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        if message.name == "copia" {
            UserDefaults.standard.set(message.body as? String ?? "", forKey: "partida")
            return
        }
        if message.name == "juego" {   // la pantalla solo se queda encendida mientras se juega
            UIApplication.shared.isIdleTimerDisabled = (message.body as? Int ?? 0) == 1
            return
        }
        let golpe = golpes[max(0, min(2, message.body as? Int ?? 0))]
        golpe.impactOccurred()
        golpe.prepare()
    }
}

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        window?.rootViewController = JuegoViewController()
        window?.makeKeyAndVisible()
        if let url = connectionOptions.urlContexts.first?.url { (window?.rootViewController as? JuegoViewController)?.abre(url) }

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func sceneWillResignActive(_ scene: UIScene) {
        (window?.rootViewController as? JuegoViewController)?.para()
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        if let url = URLContexts.first?.url { (window?.rootViewController as? JuegoViewController)?.abre(url) }
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}
