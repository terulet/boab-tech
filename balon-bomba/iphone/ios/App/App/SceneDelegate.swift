import UIKit
import Capacitor
import WebKit

// Pantalla del juego: sin barra de estado y sin que un gesto en el borde te saque a media partida
class JuegoViewController: CAPBridgeViewController, WKScriptMessageHandler {
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }

    // Vibración: el juego manda 0 (suave), 1 (media) o 2 (fuerte)
    override func capacitorDidLoad() {
        webView?.configuration.userContentController.add(self, name: "golpe")
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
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

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}
