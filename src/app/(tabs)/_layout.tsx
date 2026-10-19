import { Tabs } from 'expo-router/js-tabs'

const TabsLayout = () => {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarStyle: { display: 'none' } }}>
      <Tabs.Screen name='index' />
    </Tabs>
  )
}

export default TabsLayout
