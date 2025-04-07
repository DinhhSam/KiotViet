import Routes from '@navigation/routes';
import {
  CommonActions,
  createNavigationContainerRef,
  StackActions,
  TabActions,
  DrawerActions,
} from '@react-navigation/native';

export const navigationRef = createNavigationContainerRef();

export function requestNavigate(name: string, params = {}) {
  navigationRef.current?.dispatch(CommonActions.navigate({ name, params }));
}

export function requestJumpTo(name: string, params = {}) {
  navigationRef.current?.dispatch(TabActions.jumpTo(name, params));
}

export function requestPush(name: string, params = {}) {
  navigationRef.current?.dispatch(StackActions.push(name, params));
}

export function requestReplaceRoute(name: string, params = {}) {
  navigationRef.current?.dispatch(StackActions.replace(name, params || {}));
}

export function requestNavigateBack() {
  navigationRef.current?.dispatch(CommonActions.goBack());
}

export function canGoBack() {
  return navigationRef.current?.canGoBack();
}

export function requestPopToTop() {
  navigationRef.current?.dispatch(StackActions.popToTop());
}

export function requestPopToRoute(name: string) {
  navigationRef.current?.dispatch(StackActions.popTo(name));
}

export function requestPop(count: number) {
  navigationRef.current?.dispatch(StackActions.pop(count));
}

export function resetStackNavigate(index: number = 0, name: Routes = Routes.LOGIN) {
  navigationRef.current?.dispatch(
    CommonActions.reset({
      index,
      routes: [
        {
          name,
        },
      ],
    })
  );
}

export function requestOpenDrawer() {
  navigationRef.current?.dispatch(DrawerActions.openDrawer());
}

export function requestCloseDrawer() {
  navigationRef.current?.dispatch(DrawerActions.closeDrawer());
}

export function requestToggleDrawer() {
  navigationRef.current?.dispatch(DrawerActions.toggleDrawer());
}
