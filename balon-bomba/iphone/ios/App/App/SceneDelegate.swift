import UIKit
import Capacitor
import WebKit

// Pantalla del juego: sin barra de estado y sin que un gesto en el borde te saque a media partida
class JuegoViewController: CAPBridgeViewController, WKScriptMessageHandler {
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }

    // Vibración: el juego manda 0 (suave), 1 (media) o 2 (fuerte)
    override func capacitorDidLoad() {
        guard let control = webView?.configuration.userContentController else { return }
        control.add(self, name: "golpe")
        control.add(self, name: "copia")
        // Si iOS ha vaciado el almacén de la web o el guardado está cortado, se recupera la copia guardada en la app antes de que arranque el juego.
        // Si el jugador acaba de elegir «Empezar de cero» (marca 'cero'), no se restaura nada
        if let copia = UserDefaults.standard.string(forKey: "partida"), !copia.isEmpty,
           let datos = try? JSONSerialization.data(withJSONObject: [copia]), let texto = String(data: datos, encoding: .utf8) {
            let guion = "try{if(!sessionStorage.getItem('cero')){var a=localStorage.getItem('balonbomba'),m=!a;if(a){try{JSON.parse(a)}catch(e){m=true;localStorage.setItem('balonbomba_copia',a)}}if(m)localStorage.setItem('balonbomba',\(texto)[0])}}catch(e){}"
            control.addUserScript(WKUserScript(source: guion, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
    }

    // Una llamada, el centro de control o un aviso a pantalla completa paran la partida
    func para() {
        webView?.evaluateJavaScript("window.__g&&window.__g.pausa()", completionHandler: nil)
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        if message.name == "copia" {
            UserDefaults.standard.set(message.body as? String ?? "", forKey: "partida")
            return
        }
        let fuerza = message.body as? Int ?? 0
        UIImpactFeedbackGenerator(style: fuerza > 1 ? .heavy : fuerza == 1 ? .medium : .light).impactOccurred()
    }
}

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        window?.rootViewController = JuegoViewController()
        window?.makeKeyAndVisible()
        UIApplication.shared.isIdleTimerDisabled = true

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func sceneWillResignActive(_ scene: UIScene) {
        (window?.rootViewController as? JuegoViewController)?.para()
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}
